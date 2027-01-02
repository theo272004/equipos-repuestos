import {crearMaquina} from './maquina.js?v=16'
import {funciona,casos,montajes} from './pasos.js?v=15'
import {crearExplora,unToque} from '../../motor3d/explora.js?v=1'
import {fotos,paradas,fotoDe} from './fotos.js?v=15'
const $=i=>document.getElementById(i),B=document.body
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))
const libro='<svg viewBox="0 0 24 24"><path d="M12 6C9 4 6 4 3 5v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1zM12 6v14"/></svg>'
const camara='<svg viewBox="0 0 24 24"><path d="M4 8h3.500L9 5.500h6L16.500 8H20v11H4zM12 16.500a3.500 3.500 0 100-7 3.500 3.500 0 000 7z"/></svg>'
const marcar=(modo)=>{$('lamina').hidden=true;B.dataset.modo=modo;for(const k of ['inicio','casos','montaje','ficha','carga'])$(k).hidden=k!==(modo==='parte'?'inicio':modo);$('xpuertas').hidden=modo!=='inicio'||!!maq?.sinVista;$('atras').hidden=modo==='carga'}
const FICHA='../../../index.html?v=equipo&id=gkf2600'
const ancha=()=>matchMedia('(min-width:900px) and (orientation:landscape),(orientation:landscape) and (max-height:520px)').matches

let maq
try{
 maq=await crearMaquina($('escena'),p=>{$('carga').querySelector('i').style.transform='scaleX('+Math.min(1,p)+')'})
}catch(e){console.error(e);$('carga').innerHTML='<p>Este equipo no puede mostrar el 3D.<br>La guía sigue funcionando con texto.</p>'
 maq={ver(){},puertas(){},aislable:()=>false,mostrar(){},tocar(){},empujar(){},margenes(){},situar(){},fase(){},n:0,sinVista:true};await new Promise(r=>setTimeout(r,1500))}

const vistaInicio={cam:[0,0,70,470,9.7,.36,0],vista:'inicio',ronda:1}
function ajustar(){
 const f=['inicio','parte'].includes(B.dataset.modo)?$('inicio'):$('ficha')
 if(f.hidden)return
 const r=f.getBoundingClientRect()
 maq.margenes(ancha()?{abajo:0,izq:r.right}:{abajo:innerHeight-r.top-(B.dataset.modo==='ficha'?26:20),izq:0})
}
// ---- Buscar lo que molesta y abrir la ficha de esa parte
const LUGAR={
 separa:funciona.findIndex(p=>p.est===1),entrada:{cam:[1,110,58,56,1.9,.42],sin:/Vástago/},dosifica:funciona.findIndex(p=>p.est===5),rechazo:funciona.findIndex(p=>p.est===7),cierre:funciona.findIndex(p=>p.est===9),salida:funciona.findIndex(p=>p.est===10),
 torreta:{cam:[0,0,30,150,7.4,.85],vista:'torreta'},motriz:{cam:[0,0,-20,230,5.6,.3],vista:'motor'},electrico:{cam:[0,215,330,300,8.25,.22,-105],vista:'panel'}}
const vistaDe=id=>{const k=LUGAR[id];if(k===undefined)return vistaInicio;const p=typeof k==='number'?{...funciona[k],luz:undefined,nombre:undefined}:k;return {...p,libre:id,ronda:0}}
const X=crearExplora({equipo:'gkf2600',panel:$('inicio'),ver:id=>{ajustar();maq.mostrar(vistaDe(id),1500)},modo:(id,m)=>maq.ver(m),modos:id=>!maq.sinVista&&maq.aislable(id),aviso:t=>avisar(esc(t))})
const GUIAS='<div class="xguias"><button data-xir="funciona/1">Cómo funciona, en 9 pasos</button><button data-xir="casos">Me pasó algo o salió una alarma</button><button data-xir="montaje">Montar y desmontar</button><button data-foto="general">Fotos reales</button><a href="../recorrido/index.html">Planos, piezas y video</a></div>'
$('xpuertas').onclick=e=>{const b=e.currentTarget,q=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',q);b.textContent=q?'Poner puertas':'Quitar puertas';maq.puertas(!q)}

// ---- Voz: lee exactamente lo que dice la pantalla, sin archivos ni internet.
let hablar=false;const puede='speechSynthesis' in window
function decir(t){if(!puede)return;speechSynthesis.cancel();if(!hablar||!t)return
 const u=new SpeechSynthesisUtterance(t.replace(/−/g,'menos ').replace(/±/g,'más o menos'));u.lang='es-CO';u.rate=.97
 const v=speechSynthesis.getVoices();u.voice=v.find(x=>/es[-_](CO|MX|US|419)/i.test(x.lang))||v.find(x=>/^es/i.test(x.lang))||null;speechSynthesis.speak(u)}
$('voz').onclick=()=>{hablar=!hablar;$('voz').setAttribute('aria-pressed',hablar);$('voz').querySelector('span').textContent=hablar?'Hablando':'Escuchar';hablar?decir(texto):speechSynthesis?.cancel()}

// ---- Manual
function abrirHoja(p){const h=$('hoja');h.querySelector('b').textContent='Manual Bosch · página '+p;const im=h.querySelector('img');$('puntos').innerHTML='';$('pie').innerHTML='';im.style.aspectRatio='';im.src='paginas/'+p+'.webp';im.alt='Página '+p+' del manual de instrucciones GKF 2600';h.showModal();h.lastElementChild.scrollTop=0}
// ---- La máquina de verdad
function abrirFoto(f,e){const h=$('hoja'),x=fotos[f],mia=n=>String(n).split(' y ').some(k=>+k===+e||(+e===10.5&&+k===10))
 h.querySelector('b').textContent=x.t;const im=h.querySelector('img');im.style.aspectRatio=x.w+'/'+x.h;im.src=x.src;im.alt='Foto real de la GKF 2600: '+x.t.toLowerCase()
 $('puntos').innerHTML=x.p.map(([n,a,b])=>'<i style="left:'+a+'%;top:'+b+'%"'+(mia(n)?' class="aqui"':'')+'>'+n+'</i>').join('')
 const ns=x.p.filter(p=>+p[0][0]).sort((a,b)=>parseInt(a[0])-parseInt(b[0]))
 $('pie').innerHTML='<ul>'+ns.map(([n])=>'<li'+(mia(n)?' class="aqui"':'')+'><b>'+n+'</b>'+(n==='10 y 11'?'Salida':paradas[n])+'</li>').join('')+'</ul><div class="mas">'+Object.keys(fotos).filter(k=>k!==f).map(k=>'<button data-foto="'+k+'" data-est="'+(e??'')+'"><img src="'+fotos[k].src+'" alt=""><span>'+fotos[k].t+'</span></button>').join('')+'</div>'
 if(!h.open)h.showModal();h.lastElementChild.scrollTop=0}
$('hoja').querySelector('button').onclick=()=>$('hoja').close();$('hoja').onclick=e=>{if(e.target===$('hoja'))$('hoja').close()}
const botonPag=p=>'<button data-pag="'+p+'">'+libro+'Manual, pág. '+p+'</button>'
document.addEventListener('click',e=>{const b=e.target.closest('[data-pag]');if(b)abrirHoja(b.dataset.pag);const c=e.target.closest('[data-foto]');if(c)abrirFoto(c.dataset.foto,c.dataset.est||null)})

// ---- Corte del pasador: el anillo guía arriba, el disco abajo y el hueco que tiene que quedar en línea.
const CORTE='<svg id="corteP" viewBox="0 0 120 150" role="img" aria-label="Corte: el pasador baja por el anillo guía y entra en el hueco del disco"><path class="g" d="M4 42h46v30H4zM70 42h46v30H70z"/><g class="d"><path d="M-30 104h80v30h-80zM70 104h80v30H70z"/></g><g class="p"><path d="M52 4h16v88l-3 4h-10l-3-4z"/></g><text x="9" y="62">Guía</text><text x="9" y="124">Disco</text></svg>'
// ---- Pasos
const guias=[...casos,...montajes]
// Controles que se mueven con el dedo: del centro hacia los lados todo empeora.
const controles={
 altura:{a:'Menos',b:'Más',dice:'Altura del disco',libre:1,pon(v){maq.alza=v*.24;return v>.7?'Más alto: más polvo':v<-.7?'Más bajo: menos polvo':'Altura del disco'}},
 capas:{a:'Separado',b:'Armado',dice:'Armar y separar las capas',libre:1,demo:u=>u<=0?0:10*Math.min(1,u*1.05),dura:9500,pon(v){maq.abre=(v+5)/10;return ''}},
 disco:{a:'Atrás',b:'Adelante',dice:'Girar el disco con la mano',demo:u=>u<=0?9:u<.35?9-6.5*u/.35:u<.5?2.5:u<.75?2.5+2.5*(u-.5)/.25:5,pon(v){maq.desfase=v*.8;return v?'No caen':'Cayeron solos'}},
 cierre:{a:'Baja',b:'Alta',dice:'Altura de los empujadores',pon(v){maq.ajuste=v<0?.6*v:.5*v;return v<0?'Queda larga':v>0?'La aplasta':'Bien cerrada'}},
 vacio:{a:'Poco',b:'Mucho',dice:'Vacío',pon(v){maq.vacio=v/5;return !v?'Abren bien':v>0?'El cuerpo rebota':v<-4.4?'No abren':'Algunas no abren'}}
}
let nombres=null,malo=false,ruta=null,camino=[],texto='',intro=true
function lista(id){return id==='funciona'?funciona:guias.find(c=>c.id===id&&!c.salta)?.pasos}
function irA(h){if(location.hash==='#'+h)encaminar();else location.hash=h}
function pinta(id,i){
 const pasos=lista(id),caso=guias.find(c=>c.id===id)
 let p=pasos[i];if(!p)return irA('')
 const mismo=ruta===id;ruta=id;if(!mismo)camino=[]
 const j=camino.indexOf(i);if(j>=0)camino.length=j+1;else camino.push(i)
 if(p.fin==='caso')p={...p,t:'¿Se resolvió?',d:'Si sí, déjalo anotado para el turno que sigue. Si no, no insistas: avisa a mantenimiento y diles en qué paso quedaste.',
  cam:vistaInicio.cam,vista:'inicio',opciones:[['Sí, anotarlo','Reporte de turno','@reporte'],['No, ver otra causa','Volver a las fallas','@casos'],['Ver cómo funciona','La máquina completa','@funciona']]}
 marcar('ficha');$('donde').textContent=caso?caso.t:'Cómo funciona'
 $('ficha').classList.toggle('seguro',!!p.seguro)
 const cu=$('cuerpo');cu.style.animation='none';cu.offsetWidth;cu.style.animation=''
 $('parte').textContent=p.parte?'Parte '+p.parte[0]+' de '+p.parte[1]+' · '+p.parte[2]:'';cu.querySelector('h2').textContent=p.t
 $('dice').textContent=p.haz&&!p.lista?'':p.d
 $('haz').hidden=!p.haz&&!p.corteP;$('haz').className=p.lista||'';$('haz').innerHTML=(p.haz?'<ol>'+p.haz.map(h=>'<li>'+esc(h)+'</li>').join('')+'</ol>':'')+(p.corteP?CORTE:'')
 $('numeros').innerHTML=(p.numeros||[]).map(x=>'<b>'+x[1]+'</b>').join('');nombres=p.nombres
 let x=''
 if(p.conecta)x+='<p class="ojo">Con la máquina conectada. Manos fuera mientras se mueve.</p>'
 if(p.nota)x+='<p>'+esc(p.nota)+'</p>'
 if(p.tabla)x+='<table><caption>'+esc(p.tabla[0])+'</caption><tr>'+p.tabla[1].map(c=>'<th scope="col">'+c[0]+'</th>').join('')+'</tr><tr>'+p.tabla[1].map(c=>'<td>'+c[1]+'</td>').join('')+'</tr></table>'
 if(p.planta)x+='<p class="planta"><b>Ya pasó aquí.</b> '+esc(p.planta[1])+'</p>'
 const fo=fotoDe(p);if(p.pag)x+='<div class="paginas">'+(p.pag2?botonPag(p.pag).replace('Manual, pág.','Pág.'):botonPag(p.pag))+(p.pag2?'<button data-pag="'+p.pag2+'">Pág. '+p.pag2+'</button>':'')+(fo?'<button data-foto="'+fo.f+'" data-est="'+fo.e+'" aria-label="Ver en la foto real">'+camara+(p.pag2?'Foto':'Foto real')+'</button>':'')+'</div>'
 $('extra').innerHTML=x
 const op=$('opciones');op.hidden=!p.opciones;op.className=p.opciones?.length>3?'muchas':''
 op.innerHTML=(p.opciones||[]).map(o=>'<button data-ir="'+o[2]+'"><b>'+esc(o[0])+'</b><span>'+esc(o[1])+'</span></button>').join('')
 $('sigue').hidden=!!p.opciones
 $('sigue').textContent=p.fin==='funciona'?'Me pasó algo':p.boton||'Siguiente'
 $('previo').disabled=camino.length<2
 // El hilo muestra lo andado y lo que falta por la ruta más corta.
 const faltan=[];if(!p.opciones||id==='funciona'){let k=i,v=0;while(v++<30){const q=pasos[k];const s=q.opciones?null:q.ir?pasos.findIndex(z=>z.id===q.ir):k+1;if(s==null||s>=pasos.length||s<0)break;faltan.push(k=s)}}
 $('numero').textContent='Paso '+(i+1)
 $('hilo').innerHTML=camino.map(()=>'<i class="ya"></i>').join('')+faltan.map(()=>'<i></i>').join('')
 $('corrido').hidden=!p.desfase&&!p.ajuste;$('corrido').className=p.ajuste?'altura'+(controles[p.ajuste].libre?' libre':''):'';malo=false;{const c=controles[p.ajuste]||{a:'A tiempo',b:'Corrido',dice:'Correr el disco'},[a,b]=$('corrido').querySelectorAll('span');a.textContent=c.a;b.textContent=c.b;$('corrido').querySelector('input').setAttribute('aria-label',c.dice)}
 $('rueda').hidden=!!p.fin&&p.fin!=='funciona'||['entera','panel'].includes(p.vista)||!!p.fuera&&p.modo!=='ciclo'&&!(p.conecta&&p.fijo==null&&p.hasta==null)
 $('marca').hidden=true;$('marca').querySelector('b').textContent=p.nombre||''
 $('ficha').scrollTop=0
 ajustar();maq.mostrar(p,1500)
 const L=$('lamina');L.hidden=!p.hoja;if(p.hoja){L.dataset.pag=p.hoja;L.style.backgroundImage='url(paginas/'+p.hoja+'.webp)';L.style.backgroundPosition='50% '+(p.corte??17)+'%';L.style.height=ancha()?'':$('ficha').getBoundingClientRect().top-86+'px'}
 if(p.desfase){const r=$('corrido').querySelector('input');r.value=0;const ini=performance.now()
  // Lo muestra una vez y luego suelta el control.
  const demo=t=>{if(ruta!==id||$('corrido').hidden||demo.fin)return;const k=Math.min(1,Math.max(0,(t-ini-1700)/1500));r.value=6*k*k*(3-2*k);maq.desfase=+r.value;if(k<1)requestAnimationFrame(demo)}
  r.oninput=()=>{demo.fin=1;maq.desfase=Math.abs(r.value)<.7?0:+r.value};requestAnimationFrame(demo)}
 if(p.ajuste){const r=$('corrido').querySelector('input');const dm=controles[p.ajuste].demo||(u=>u<=0||u>=1?5:5-4.6*Math.sin(2*Math.PI*u));r.value=dm(0);let suelto=false;const ini=performance.now()
  const pon=()=>{let v=+r.value-5;const libre=controles[p.ajuste].libre;if(!libre&&Math.abs(v)<.7)v=0;const estado=controles[p.ajuste].pon(v);malo=!libre&&v!==0&&p.ajuste!=='cierre';$('marca').querySelector('b').textContent=estado;r.setAttribute('aria-valuetext',estado)}
  const demo=t=>{if(ruta!==id||!$('corrido').classList.contains('altura')||suelto)return;const u=(t-ini-1800)/(controles[p.ajuste].dura||6000);r.value=dm(u);pon();if(u<1)requestAnimationFrame(demo)}
  r.oninput=()=>{suelto=true;pon()};requestAnimationFrame(demo)}
 texto=p.t+'. '+(p.haz&&!p.lista?p.haz.join('. ')+'.':p.d+(p.haz?' '+p.haz.join('. ')+'.':''))+(p.conecta?' Con la máquina conectada. Manos fuera mientras se mueve.':'')+(p.nota?' '+p.nota:'')+(p.opciones?' '+p.opciones.map(o=>o[0]+': '+o[1]).join('. '):'');decir(texto)
}
function siguiente(){
 const pasos=lista(ruta),i=camino.at(-1),p=pasos[i]
 if(p.fin==='funciona')return irA('casos');if(p.opciones||p.fin)return
 const k=p.ir?pasos.findIndex(z=>z.id===p.ir):i+1;irA(ruta+'/'+(k+1))
}
const anterior=()=>{if(camino.length>1)irA(ruta+'/'+(camino.at(-2)+1))}
$('sigue').onclick=siguiente;$('previo').onclick=anterior
$('opciones').onclick=e=>{const d=e.target.closest('button')?.dataset.ir;if(!d)return
 if(d==='@reporte')location.href='../../../reporte.html';else if(d[0]==='@')irA(d==='@funciona'?'funciona/1':d.slice(1))
 else irA(ruta+'/'+(lista(ruta).findIndex(z=>z.id===d)+1))}
const dedonde=()=>montajes.some(c=>c.id===ruta)?'montaje':'casos'
$('atras').onclick=()=>B.dataset.modo==='inicio'?location.href=FICHA:irA(ruta&&ruta!=='funciona'&&B.dataset.modo==='ficha'?dedonde():'')

// ---- Buscador por número de alarma y lista de fallas
const filas=a=>a.map(c=>'<li><button data-caso="'+(c.salta||c.id)+'"><b>'+esc(c.t)+'</b><span>'+esc(c.s)+'</span></button></li>').join('')
$('lista').innerHTML=filas(casos);$('listaMontaje').innerHTML=filas(montajes)
$('casos').onclick=$('montaje').onclick=e=>{const c=e.target.closest('[data-caso]');if(c)irA(c.dataset.caso.includes('/')?c.dataset.caso:c.dataset.caso+'/'+(c.dataset.paso||1))}
let alarmas=null
// Alarmas que entran directo al paso que las resuelve.
const directo={43:'trabado',47:'referencia',91:'referencia',57:'quien',90:'quien',87:'servo',88:'servo',89:'servo',290:'frenada',291:'falta',460:'falta',294:'sensor',53:'paro',63:'paro',274:'aire',1:'motor',2:'motor',3:'motor',48:'motor',49:'reinicio',51:'reinicio',52:'reinicio',54:'reinicio',62:'reinicio',78:'reinicio',358:'puertas',368:'puertas'}
for(let k=389;k<396;k++)directo[k]='puertas'
$('alarma').oninput=async e=>{
 const v=e.target.value=e.target.value.replace(/\D/g,''),h=$('hallazgo')
 alarmas||=await fetch('alarmas.json?v=1').then(r=>r.json()).catch(()=>null)
 if(v!==$('alarma').value)return
 if(!v||!alarmas){h.innerHTML=v?'<div><p>No pude abrir la lista de alarmas. Revisa la conexión.</p></div>':'';return}
 const r=alarmas.filter(a=>a[0]===+v)
 h.innerHTML=r.length?r.map(([n,t,p,k])=>{
  const c=k==='f'&&casos.find(c=>c.alarmas.includes(n)),i=c&&directo[n]?c.pasos.findIndex(z=>z.id===directo[n])+1:1
  return '<div><small>'+(k==='f'?'Falla ':'Mensaje ')+n+'</small><p>'+esc(t)+'</p><div class="fila">'+(c?'<button class="accion" data-caso="'+c.id+'" data-paso="'+i+'">Guíame</button>':'')+'<button class="accion clara" data-pag="'+p+'">Ver la página</button></div></div>'}).join('')
  :v.length>1?'<div><p>El manual no trae el número '+v+'.</p><small>Revisa que lo hayas copiado bien.</small></div>':''
}

// ---- Rueda: mover la máquina con el dedo
const rueda=$('rueda');let xr=null,imp=0
rueda.onpointerdown=e=>{xr=e.clientX;imp=0;rueda.setPointerCapture(e.pointerId);rueda.classList.add('usada')}
rueda.onpointermove=e=>{if(xr===null)return;const d=e.clientX-xr;xr=e.clientX;imp=d;maq.empujar(-d/260)}
rueda.onpointerup=rueda.onpointercancel=()=>{xr=null;let v=imp;const f=()=>{if(xr!==null||Math.abs(v)<.4)return;v*=.93;maq.empujar(-v/260);requestAnimationFrame(f)};f()}
rueda.onkeydown=e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(d){e.stopPropagation();e.preventDefault();maq.empujar(d*.05)}}

// ---- Tocar una pieza y deslizar la ficha
const alaParte=unToque(k=>irA('parte/'+k))
let dn=null
$('escena').addEventListener('pointerdown',e=>{dn=[e.clientX,e.clientY,e.timeStamp]})
$('escena').addEventListener('pointerup',e=>{
 if(!dn||Math.hypot(e.clientX-dn[0],e.clientY-dn[1])>8||e.timeStamp-dn[2]>450)return
 const r=maq.tocar(e.clientX,e.clientY);if(!r)return
 if(['inicio','parte'].includes(B.dataset.modo)){avisar(esc(r.label)+(r.ref?' · '+esc(r.ref):''));if(r.parte)alaParte(r.parte);return}
 const k=funciona.findIndex(p=>p.est===r.est||r.est===2&&p.est===1||r.est===11&&p.est===10)
 avisar(esc(r.label)+(r.ref?' · '+esc(r.ref):''),B.dataset.modo==='inicio'&&r.est>0&&k>0?['Ver',()=>irA('funciona/'+(k+1))]:null)
})
let tA;function avisar(t,b){const a=$('aviso');a.innerHTML=t;if(b){const x=document.createElement('button');x.textContent=b[0];x.onclick=()=>{a.classList.remove('ver');b[1]()};a.append(x)}a.classList.add('ver');clearTimeout(tA);tA=setTimeout(()=>a.classList.remove('ver'),b?4500:2600)}
let sx=null;$('cuerpo').addEventListener('touchstart',e=>{sx=[e.touches[0].clientX,e.touches[0].clientY]},{passive:true})
$('cuerpo').addEventListener('touchend',e=>{if(!sx)return;const dx=e.changedTouches[0].clientX-sx[0],dy=e.changedTouches[0].clientY-sx[1];sx=null;if(Math.abs(dx)>60&&Math.abs(dx)>2*Math.abs(dy))dx<0?siguiente():anterior()},{passive:true})
addEventListener('keydown',e=>{if(e.target.closest('input,dialog')||B.dataset.modo!=='ficha')return;if(e.key==='ArrowRight')siguiente();if(e.key==='ArrowLeft')anterior()})

const marca=$('marca')
let faseVista
maq.alMover=({n,choca,etiqueta,volando,fase,numeros,caida,desfase})=>{
 const ol=$('haz').querySelector('ol');if(ol&&(fase!==faseVista||ol.dataset.f!=fase)){faseVista=fase;ol.dataset.f=fase;[...ol.children].forEach((l,i)=>l.classList.toggle('ahora',i===fase))}
 if(nombres&&fase>=0&&marca.lastElementChild.textContent!==nombres[fase])marca.lastElementChild.textContent=nombres[fase]
 const nu=$('numeros');nu.hidden=!numeros||volando||B.dataset.modo!=='ficha'
 if(numeros&&!nu.hidden)[...nu.children].forEach((b,i)=>{const [x,y,a,ya]=numeros[i];b.style.opacity=a>.3?1:0;b.style.transform='translate('+Math.min(innerWidth-32,Math.max(4,x-14))+'px,'+(y-14)+'px)';b.classList.toggle('ahora',ya||$('haz').className==='doble'&&i===fase)})
 const co=document.getElementById('corteP');if(co){const x=Math.max(-24,Math.min(24,desfase*7)),k=caida[0]/9.6;co.querySelector('.d').setAttribute('transform','translate('+x+' 0)');co.querySelector('.p').setAttribute('transform','translate(0 '+(38*(1-k)+4*k)+')');co.classList.toggle('mal',Math.abs(desfase)>=.3)}
 rueda.firstElementChild.style.transform='translateX('+(-(n*260)%12)+'px)';rueda.setAttribute('aria-valuenow',Math.round((n%1)*100))
 const ver=etiqueta&&$('lamina').hidden&&B.dataset.modo==='ficha'&&!volando&&marca.lastElementChild.textContent
 if(ver){marca.hidden=false;const w=marca.lastElementChild.offsetWidth/2+10,x=Math.min(innerWidth-w,Math.max(w,etiqueta[0]));marca.style.transform='translate('+x+'px,'+Math.max(118,etiqueta[1])+'px)'}else marca.hidden=true
 marca.classList.toggle('choca',choca||malo)
}

function encaminar(){
 const [a,b]=location.hash.slice(1).split('/')
 speechSynthesis?.cancel?.();$('aviso').classList.remove('ver')
 $('voz').hidden=!puede||!lista(a)
 if(lista(a)){const i=Math.max(0,(+b||1)-1);intro=false;return pinta(a,i)}
 ruta=null;camino=[];X.cierra();B.classList.toggle('xabre',false)
 if(a==='parte'&&b){marcar('parte');$('donde').textContent='Bosch GKF 2600';intro=false;$('voz').hidden=true;X.ficha(b);X.existe(b).then(s=>{s?ajustar():irA('')}).catch(()=>{});return}
 if(a==='casos'||a==='montaje'){marcar(a);$('donde').textContent='Inicio';intro=false;return}
 marcar('inicio');$('inicio').innerHTML='<div>'+X.casa({guias:GUIAS})+'</div>';$('inicio').scrollTop=0;X.prende();$('donde').textContent='Ficha de la Bosch';ajustar();$('voz').hidden=true
 if(intro){intro=false;maq.fase(.2);maq.mostrar({cam:[0,0,30,78,9.7,1.05],vista:'torreta'},0);setTimeout(()=>{if(B.dataset.modo==='inicio')maq.mostrar(vistaInicio,3400)},1300);$('inicio').classList.add('llega')}else maq.mostrar(vistaInicio,1600)
}
addEventListener('hashchange',encaminar);addEventListener('resize',()=>{ajustar()})
encaminar();window.guia={maq,funciona,casos:guias.filter(c=>!c.salta)}
