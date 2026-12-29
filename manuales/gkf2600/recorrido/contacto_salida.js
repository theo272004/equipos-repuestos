// Contacto rígido de la cápsula cerrada. El tiempo se normaliza por escena.
// Las dos estaciones comparten las fases. Cada representación usa su propia
// geometría (coordenadas gráficas del corte o unidades del modelo GLB).
const salidaFases = {toque:.16, libera:.43, aterriza:.66, fin:.96}
const limitarUnidad = x=>Math.max(0,Math.min(1,x))
function intervaloSalida(t,a,b){return limitarUnidad((t-a)/(b-a))}
function suaveSalida(x){return x*x*(3-2*x)}
function fasesSalida(t){
 const {toque,libera,aterriza,fin}=salidaFases
 const approach=suaveSalida(intervaloSalida(t,.06,toque))
 const lift=suaveSalida(intervaloSalida(t,toque,libera))
 const flight=intervaloSalida(t,libera,aterriza)
 const slide=intervaloSalida(t,aterriza,fin)
 return {approach,lift,flight,slide,returning:suaveSalida(intervaloSalida(t,libera,.82))}
}

// Envolvente convexa de la silueta exterior real, con las esquinas de encaje.
// La comparación contra la recta de la rampa usa el soporte de los arcos
// completos. Esto es conservador y evita depender de píxeles o de muestreo.
const rampaSalida = {inicio:44,fin:365,y:142,pendiente:.25,espesor:5}
function apoyoCorteSalida(angulo,m){
 const c=Math.cos(angulo),s=Math.sin(angulo)
 const normal=Math.hypot(1,m)
 const points=[
  [45*s-36*m/normal,-45*c+36/normal],
  [-60*s-29*m/normal,60*c+29/normal],
  ...[[-36,7],[36,7],[-29,-18],[29,-18]].map(([x,y])=>[c*x-s*y,s*x+c*y])
 ]
 return points.reduce((a,b)=>a[1]-m*a[0]>b[1]-m*b[0]?a:b)
}
function poseCorteSalida(t){
 const p=fasesSalida(t),r=rampaSalida
 const angulo=(Math.PI/2+Math.atan(r.pendiente))*suaveSalida(p.flight)
 const x=100*p.flight+376*p.slide*(.347+.653*p.slide)
 const piso=r.y+(x-r.inicio)*r.pendiente
 const [ax,ay]=apoyoCorteSalida(angulo,r.pendiente)
 const apoyo=piso-ay+r.pendiente*ax
 const alturaLiberacion=24
 const [landingX,landingY]=apoyoCorteSalida(Math.PI/2+Math.atan(r.pendiente),r.pendiente)
 const aterrizaje=r.y+(100-r.inicio)*r.pendiente-landingY+r.pendiente*landingX
 const y=t<=salidaFases.libera?262+(alturaLiberacion-262)*p.lift:
    p.flight<1?Math.min(apoyo,alturaLiberacion+(aterrizaje-alturaLiberacion)*p.flight*p.flight):apoyo
 const topeReposo=366,topeElevado=alturaLiberacion+89
 const punta=t<=salidaFases.toque?topeReposo-15*p.approach:
    351+(topeElevado-351)*p.lift+(topeReposo-topeElevado)*p.returning
 return {x,y,angulo,punta,apoyo,contacto:[x+ax,y+ay]}
}

// Fondo de la canaleta C117 en su marco: dos alas y un plano central (modelo.py, fondo).
const alaSalida=108,verticeSalida=alaSalida/Math.cos(Math.PI/12)
const pliegueSalida=20/(174-verticeSalida)
const laderaSalida=20/(Math.cos(Math.PI/12)*174+Math.sin(Math.PI/12)*13-alaSalida)
function fondoSalida(x,z){
 const r=Math.cos(Math.PI/12)*-z+Math.sin(Math.PI/12)*Math.abs(x)-alaSalida
 return {ala:r,y:55.2-Math.max(pliegueSalida*(-z-verticeSalida),laderaSalida*r)}
}
