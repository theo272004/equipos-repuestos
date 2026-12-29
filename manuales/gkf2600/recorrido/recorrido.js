const guia=(()=>{
 const external=icon('M6 18L18 6M7 6H18V17'),pad=n=>String(n).padStart(2,'0'),fmt=s=>Math.floor(s/60)+':'+pad(Math.floor(s%60))
 const pos=[[282,159],[319,153],[346,161],[369,183],[373,215],[369,241],[350,263],[319,275],[284,267],[257,250],[248,217],[255,181]]
 const icoPlay=icon('M6 4L20 12 6 20Z'),icoPause=icon('M8 4V20M16 4V20'),icoAudio=icon('M4 9H8L13 4V20L8 15H4Z M16 8Q20 12 16 16 M19 5Q26 12 19 19'),icoMute=icon('M4 9H8L13 4V20L8 15H4Z M16 9L22 15M22 9L16 15')
 const flex=(s,b)=>'<span class="long">'+s+'</span><span class="short">'+b+'</span>'
 const root=$('guide'),stageG=$('drawing'),audio=new Audio()
 const entries=[['Llenado y salida','Una cápsula conforme'],['La cápsula no se abre','Rechazo en la posición 7'],['Falta el cuerpo al cerrar','Retirada en la posición 12']]
 let aux=false,routeId=0,index=-1,seconds=0,playing=false,sound=true,rate=1,lastTick=0,mode='anime',lastDraw=-1,atEnd=false,exited=false,ticket=0,waitAudio=false
 let alCargar=null
 let live3=null,liveLoad=null,rev=0,excursion=false
 const list=()=>paths[routeId],now=()=>aux=='roce'?['roce',7,78]:aux?scriptES.find(s=>s[0]=='asb'):list()[index],length=()=>aux=='roce'?6:duraciones[now()[0]],on=()=>!root.hidden
 const mask=[1,2,3].map((n,i)=>'<svg viewBox="0 0 38 42" stroke-width="1.6" stroke="currentColor" fill="none"><g transform="rotate(32 19 21)"><path d="M11 21V11a8 8 0 0 1 16 0v10Z" fill="#f2c993" stroke="'+(i?'#864b1d':'#f2c993')+'"/>'+(i==2?'<path d="M12 25V31a7 7 0 0 0 14 0V25" stroke-dasharray="3 4"/>':'<path d="M12 22V31a7 7 0 0 0 14 0V22"/>')+(i==0?'<path d="M15 25V31a4 4 0 0 0 8 0V25Z" stroke="none" fill="#eee9de"/>':i==1?'<path d="M7 19H1m3-3 3 3-3 3M31 19h6m-3-3-3 3 3 3"/>':'')+'</g></svg>')
 const getImg=(pg,ext='svg')=>asset('recursos/'+pg+'.'+ext)
 $('startImg').src=getImg('M66')
 $('gFull').innerHTML=$('full').innerHTML;$('gFull').onclick=$('full').onclick
 $('gExplore').innerHTML=cube+'Explorar máquina'
 $('repeat').innerHTML=icon('M5 4V10H11M5 10A8 8 0 1 1 5 16')
 $('stepBack').innerHTML=back+flex('Anterior','')
 $('xChapters').innerHTML=$('close').innerHTML
 $('xChapters').onclick=()=>$('chapters').close()
 $('chapters').onclick=e=>{if(e.target===$('chapters'))$('chapters').close()}
 const btnNarr=button($('startAudio'),'',()=>mute())
 const contents=icon('M3 6H5M3 12H5M3 18H5M9 6H21M9 12H21M9 18H21')
 button($('startAudio'),contents+'Ir a un paso',()=>{routeId=0;$('stepIndex').click()})
 entries.forEach(([title,sub],i)=>button($('pathList'),mask[i]+'<span><strong>'+title+'</strong><i>'+sub+' · '+fmt(paths[i].reduce((s,n)=>s+duraciones[n[0]],0))+'</i></span>'+icoPlay,()=>{routeId=i;go(0,true)}))
 button($('startAudio'),cube+'Choques en 3D',()=>{routeId=0;go(list().findIndex(r=>r[0]=='sale'),true)})
 function syncSound(){
  btnNarr.innerHTML=(sound?icoAudio:icoMute)+(sound?'Narración activada':'Narración desactivada')
  $('sound').innerHTML=sound?icoAudio:icoMute
  $('sound').title=sound?'Silenciar narración':'Activar narración'
  $('sound').setAttribute('aria-pressed',String(sound))
  btnNarr.setAttribute('aria-pressed',String(sound));audio.muted=!sound
 }
 function mute(){sound=!sound;syncSound();if(playing&&sound&&audio.paused)startAudio()}
 $('sound').onclick=mute;syncSound()
 function startAudio(){
  const n=++ticket
  if(aux=='roce'||!sound||!playing||seconds>length()-1.21){waitAudio=false;return}
  waitAudio=true
  try{audio.currentTime=seconds;audio.playbackRate=rate
  audio.play().then(()=>{if(n==ticket){waitAudio=false;lastTick=performance.now()}}).catch(()=>{if(n==ticket){waitAudio=false;sound=false;syncSound();$('sound').title='Voz no disponible. Pulsa para reintentar'}})
  }catch{waitAudio=false}
 }
 function progress(){
  let q=Math.min(1,seconds/length())
  $('seek').value=Math.round(1000*q);$('time').textContent=fmt(seconds)
  render(q)
 }
 function seek(q){
  seconds=length()*q;atEnd=false;waitAudio=false;ticket++;audio.pause()
  if(playing)startAudio()
  progress();controls()
 }
 $('seek').oninput=e=>seek(+e.target.value/1000)
 $('speed').onchange=()=>{rate=+$('speed').value;audio.playbackRate=rate}
 function controls(){
  $('gPlay').innerHTML=(playing?icoPause:icoPlay)+flex(playing?'Pausar':atEnd?'Reiniciar':'Reproducir','')
  $('gPlay').setAttribute('aria-label',playing?'Pausar recorrido':atEnd?'Reiniciar recorrido':'Reproducir recorrido')
  $('stepForward').innerHTML=(aux?'Volver al paso':index===list().length-1?'Finalizar':'Siguiente')+arrow
  $('stepBack').title=index==0?'Elegir otro recorrido':'Paso anterior'
  $('stepBack').innerHTML=back+flex(index===0?'Inicio':'Anterior','')
 }
 function pause(){playing=false;waitAudio=false;ticket++;audio.pause();if(index>=0)controls()}
 function play(){
  if(atEnd){go(0,true);return}
  if(seconds>length()-.01)seconds=0
  playing=true;lastTick=performance.now();startAudio();controls()
 }
 $('gPlay').onclick=()=>playing?pause():play()
 $('repeat').onclick=()=>{pause();seek(0);play()}
 $('stepBack').onclick=()=>index>0?go(aux?index:index-1,playing):home()
 $('stepForward').onclick=()=>index<list().length-1?go(index+1,playing):finish()
 function finish(){
  pause();atEnd=true;seconds=length();progress();controls()
  $('stepForward').textContent='Otros recorridos'
  $('cue').textContent=['Fin · La cápsula salió por la posición 10. El alojamiento vuelve a la entrada.','Fin · La aspiración retiró la cápsula entera en la posición 7.','Fin · La limpieza retiró la tapa en la posición 12.'][routeId]

 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing)pause()})
 function frame(ms){
  if(playing&&!waitAudio&&on()){
    const dt=Math.max(0,Math.min(.25,(ms-lastTick)/1000))
    if(!audio.paused&&!audio.ended&&!audio.seeking)seconds=audio.currentTime
    else seconds+=dt*rate
    if(seconds>=length()){
     if(aux){seconds=length();pause();progress()}
     else if(index<list().length-1)go(index+1,true);else finish()
    }
    else if(mode=='model'||ms-lastDraw>40){lastDraw=ms;progress()}
  }
  lastTick=ms;requestAnimationFrame(frame)
 }
 requestAnimationFrame(frame)
 function visible(homeOnly){
  closePanel(false);if(solid)leaveCAD();$('tip').hidden=true
  document.body.classList.add('guiding');root.hidden=false
  $('work').hidden=$('player').hidden=$('cases').hidden=homeOnly;$('start').hidden=!homeOnly
  root.scrollTop=0;exited=false
 }
 function home(){pause();aux=false;index=-1;mode='anime';visible(true);if($('chapters').open)$('chapters').close()}
 $('gbrand').onclick=$('cases').onclick=home
 function explore(){
  if(on()&&index>=0&&!excursion){
   history.pushState({gkfAtlas:true},'');excursion=true
  }
  pause();exited=true;root.hidden=true;document.body.classList.remove('guiding')
  $('guidedBack').innerHTML=back+(index<0?'Inicio':'Volver al paso '+(index+1))
  $('guidedBack').title=index<0?'Volver al inicio':'Volver al paso '+(index+1)
 }
 function resumeStep(){
  visible(false);buildView();progress();controls();if(atEnd)finish()
 }
 window.addEventListener('popstate',()=>{
  if(excursion&&!history.state?.gkfAtlas){
   excursion=false
   if(index>=0)resumeStep()
  }
 })
 $('stationProcess').onclick=()=>{
  routeId=0
  const step=stationIndex(zone)
  if(excursion&&history.state?.gkfAtlas){
   history.replaceState(null,'')
   excursion=false
  }
  if(step>=0)go(step,false)
 }
 $('guidedBack').onclick=()=>{
  if(excursion&&history.state?.gkfAtlas){history.back();return}
  if(index>=0){resumeStep();return}
  home()
 }
 async function machine(){explore();stack=[];await jump(0,'M66',false)}
 $('gExplore').onclick=$('startImg').onclick=$('openMachine').onclick=machine
 function stationIndex(i){return list().findIndex(s=>s[1]==i&&s[0]!='mapa')}
 function mapEl(host,large=false){
  host.replaceChildren();let map=node('div',host,'plateMap'),im=node('img',map);im.src=getImg('M67');im.alt='Torreta · manual Bosch, página 67';im.draggable=false
  pos.forEach(([x,y],i)=>{
   let n=stationIndex(i+1),txt='Posición '+(i+1)+' · '+mapNames[i]
   let b=button(map,'',()=>{if(n>=0)go(n,playing)},'pinMap')
   b.disabled=n<0;b.setAttribute('aria-label',txt);b.title=n<0?'El rechazo termina en 7':txt
   b.style.left=x/5+'%';b.style.top=y/4.25+'%'
   if(i+1==now()[1])b.classList.add('current')
  })
  if(large)fitMap()
 }
 function fitMap(){
  let m=stageG.querySelector('.plateMap')
  if(!m)return
  const w=Math.min(stageG.clientWidth,stageG.clientHeight*500/425)
  Object.assign(m.style,{width:w+'px',height:w*425/500+'px',left:(stageG.clientWidth-w)/2+'px',top:(stageG.clientHeight-w*425/500)/2+'px'})
 }
 new ResizeObserver(fitMap).observe(stageG)
 function buildView(){
  let request=++rev
  $('cameraTools').hidden=mode!='model'
  $('animated3d').setAttribute('aria-pressed',String(mode=='model'))

  const [id,z,pg]=now()
  $('lid3').hidden=![10,11].includes(z)
  stageG.replaceChildren()
  $('playView').setAttribute('aria-pressed',String(mode=='anime'));$('paperView').setAttribute('aria-pressed',String(mode=='paper'))

  $('animated3d').hidden=$('solidView').hidden=aux
  $('paperView').hidden=id=='mapa'
  $('solidView').innerHTML=([4,6,8].includes(z)||id=='mapa'?'Torreta':'Ver piezas')+external
  $('playView').textContent=id=='mapa'?'Mapa':id=='estribo'?'Estribo':'Corte animado'
  if(aux=='roce')$('playView').textContent='Corte animado'
  if(aux===true)$('playView').textContent='Soplado ASB'
  if(mode=='model'){
   let start=()=>{if(on()&&mode=='model'&&rev===request){live3.setup(now(),routeId);render(seconds/length());alCargar?.();alCargar=null}}
   if(live3)start()
   else{
    stageG.textContent='Preparando el conjunto 3D…'
    if(!liveLoad)liveLoad=seguidor3D()
    liveLoad.then(v=>{live3=v;start()}).catch(e=>{if(request===rev){mode='anime';buildView();$('animated3d').disabled=true;$('animated3d').textContent='3D no disponible'}liveLoad=null})
   }
   return
  }
  if(aux===true&&mode=='anime'){
   const holder=node('div',stageG,'asbFrame')
   const im=node('img',holder)
   im.src=getImg('M72');im.alt='Soplado de la pista y depósito de recogida, manual Bosch página 72'
   holder.insertAdjacentHTML('beforeend','<svg viewBox="0 0 484 448" aria-hidden="true"><rect x="277" y="241" width="30" height="172" rx="6"/><path d="M226 342 L272 318 M248 315 L272 318 L261 343"/><rect x="360" y="169" width="104" height="226" rx="5"/></svg>')
  }
  else if(id=='mapa')mapEl(stageG,true)
  else if(mode=='paper'||id=='estribo'){
   const det=mode=='anime'
   let im=node('img',stageG,'diagram')
   im.src=det?asset('recursos/C105.webp'):getImg('M'+pg);im.alt=det?'Despiece de rechazo':'Manual de instrucciones, página '+pg
   im.onclick=()=>openSource(det)
   if(det){
     im.classList.add('cropEstribo')
     const hi=new Image();hi.onload=()=>{if(im.isConnected)im.src=hi.src};hi.src=asset('recursos/C105.png')
   }
  }
  render(seconds/length())
 }
 function render(t){
  let [id,z,pg]=now(),cue=''
  if(id=='mapa'){
   const stop=routeId==1?7:12
   let k=Math.min(1,Math.max(0,(t-.23)/.62)),n=1+Math.round(k*(stop-1))
   $('mini').querySelectorAll('.pinMap').forEach((b,i)=>b.classList.toggle('current',i+1==n))
   $('status').textContent=n+' · '+mapNames[n-1]
  }
  if(mode=='model'){
   if(live3)live3.update(t)
   cue=detalleContacto(id,t)?.texto||'Arrastra para girar · Usa + y − para acercar o alejar'
   if(esLote(id))cue=t<24/descarga.frames?'El expulsor se aproxima a la base':t<90/descarga.frames?'Contacto y elevación por la guía':t<.24?'El desvío curvo la gira hacia la canaleta':t<.5?'Las dos hileras convergen y las cápsulas chocan':'Deslizamiento y salida por la boca'
  }else if(id=='mapa'){
   let k=Math.min(1,Math.max(0,(t-.23)/.62)),m=routeId==1?7:12,n=1+Math.round(k*(m-1))
   stageG.querySelectorAll('.pinMap').forEach((b,i)=>{b.classList.toggle('current',i+1==n);b.classList.toggle('visited',i+1<n)})
   cue=n+' · '+mapNames[n-1]+'   —   '+(routeId==1?'Recorrido hasta el rechazo':'Mapa de las 12 posiciones')
  }else if(mode=='paper')cue='Manual Bosch · pág. '+pg+' · Toca el dibujo para ampliarlo.'
  else if(aux===true){
   let n=t<.34?0:t<.56?1:2
   stageG.querySelectorAll('.asbFrame svg>*').forEach((o,i)=>o.style.opacity=n==i?'1':'0')
   cue=['1 · Se identifica la pista con faltantes repetidos.','El soplado despeja la pista del almacén.','2 · Las cápsulas llegan al depósito de recogida.'][n]
  }
  else if(id=='estribo')cue='Catálogo · pág. 105 · Toca el estribo para ver su ficha.'
  else{
   let [svg,c]=seccion(id,t,routeId);stageG.innerHTML=svg;cue=detalleContacto(id,t)?.texto||c
  }
  if($('cue').textContent!==cue)$('cue').textContent=cue
 }
 function go(k,auto=true,q=0,asb=false){
  alCargar=null;pause();aux=asb;if(aux)mode='anime';index=k;seconds=q*length();atEnd=false;if(mode!='model')mode='anime'
  $('stepForward').onclick=()=>aux?go(index,false):index<list().length-1?go(index+1,playing):atEnd?home():finish()
  if(!on()||!$('start').hidden)visible(false)
  const [id,z,pg,h,state,desc,extra]=now()
  if(esLote(id)&&!$('animated3d').disabled){
   mode='model'
   if(id==='sale')alCargar=()=>live3.foco(false,seconds/length())
  }
  $('position').textContent=id=='mapa'?'Vista general':'Posición '+pad(z)+' / 12'
  $('stepIndex').innerHTML='Paso '+(index+1)+' de '+list().length+icon('M6 9L12 15L18 9')
  $('headline').textContent=h;$('description').textContent=desc;$('detail').textContent=extra
  $('status').textContent=(routeId==1&&['linea','sonda'].includes(id))?'Sin separar':id=='estribo'&&routeId!=1?'Tapa conservada':state
  $('kind').textContent=entries[routeId][0]
  $('status').title=entries[routeId][0]
  $('endTime').textContent=fmt(length())
  $('gSource').innerHTML='Manual · pág. '+pg+'  /  Abrir fuente'+external
  $('branch').replaceChildren()
  let alter=(msg,i,id2)=>button($('branch'),msg+external,()=>{routeId=i;go(list().findIndex(s=>s[0]==id2),true)})
  if(id=='mapa'&&routeId==1)alter('Ir a la apertura fallida',1,'fallo')
  if(id=='mapa'&&routeId==2)alter('Ir al cierre incompleto',2,'falta')
  if(id=='mapa'&&routeId==0)button($('branch'),contents+'Elegir un paso',()=>$('stepIndex').click())
  if(esLote(id)){
   $('detail').textContent='La tapa ámbar identifica la cápsula de esta línea. Simulación de contacto a cámara lenta. El giro nace del contacto con el desvío curvo. La velocidad del expulsor y la fricción aún no se han medido.'
   const impacto=impactoSalida
   function enfocar(choque){
    const apuntar=()=>live3.foco(choque,seconds/length())
    if(mode=='model'&&live3)apuntar()
    else{alCargar=apuntar;mode='model';buildView()}
   }
   button($('branch'),'Seguir cápsula',()=>enfocar(false))
   button($('branch'),'Pausar en el choque',()=>{
    pause();seconds=length()*Math.ceil(impacto[0])/descarga.frames
    progress();enfocar(true);controls()
   })
  }
  if(momentoContacto[id]!=null)button($('branch'),'Ver contacto en el corte',()=>{
   pause();mode='anime';seconds=length()*momentoContacto[id];buildView();progress();controls()
  })
  if(id=='retira')$('detail').textContent=extra+' En «Modelo 3D» el movimiento sale del empuje, los choques y el arrastre del aire, a cámara lenta. El caudal, la carrera y los tiempos son supuestos.'
  if(id=='retira'||id=='estribo')button($('branch'),'Roce de un botador · ejemplo',()=>go(index,false,0,'roce'))
  if(aux=='roce'){
   $('position').textContent='Posición 07 / 12 · Ejemplo'
   $('headline').textContent='Dónde podría rozar un botador'
   $('description').textContent='Un botador desviado lateralmente puede tocar el borde del alojamiento durante la subida.'
   $('detail').textContent='El reporte H20261203-2811 registra botadores doblados y roce. El punto mostrado es ilustrativo.'
   $('branch').replaceChildren()
   button($('branch'),back+'Volver al rechazo',()=>go(index,false))
  }
  if(id=='sonda')button($('branch'),'¿Y si el faltante se repite?'+external,()=>go(index,true,0,true))
  if(aux===true){
   $('position').textContent='Alimentación · ASB'
   $('kind').textContent='Respuesta a un faltante repetido'
   $('mini').querySelectorAll('.pinMap').forEach((b,i)=>b.classList.toggle('current',i<2))
   button($('branch'),back+'Volver a la exploración',()=>go(index,true))
  }
  if(id=='vacio')alter('¿Y si no se abre?',1,'fallo')
  if(id=='fallo')alter('Ver apertura correcta',0,'vacio')
  if(id=='rechazo')alter('Seguir la cápsula rechazada',1,'retira')
  if(id=='retira')alter('Seguir la cápsula conforme',0,'rechazo')
  if(id=='cierra')alter('¿Y si falta el cuerpo?',2,'falta')
  if(id=='falta')alter('Ver cierre correcto',0,'cierra')
  if(id=='estribo')button($('branch'),'Ficha y modelo del estribo'+external,()=>openSource(true))
  if(id=='limpia')alter('Comparar con el cierre fallido',2,'falta')
  if(id=='aspira')alter('Ver rechazo en la posición 7',1,'retira')
  if(index===list().length-1)button($('branch'),'Plan de inspección'+external,async()=>{await machine();agenda()})
  mapEl($('mini'));buildView();$('explain').scrollTop=0
  if(aux=='roce')audio.removeAttribute('src');else audio.src=asset('voz/'+id+'.mp3');audio.playbackRate=rate;audio.muted=!sound
  controls();progress()
  if(auto){
   if(mode==='model'&&!live3){
    const token=rev
    liveLoad?.then(()=>{if(rev===token&&on()&&index===k&&!playing)play()}).catch(()=>{})
   }
   else play()
  }
 }
 async function openSource(det=false){
  const [id,z,pg]=now();explore()
  if(det){await piece(rec('8-104-308-177'));return}
  const target=id=='mapa'?14:id=='asb'?1:z
  await jump(target,'M'+pg)

 }
 $('solidView').onclick=async()=>{
  const [id,z]=now();explore()
  const dest=id=='mapa'||[4,6,8].includes(z)?14:z
  await jump(dest,dest==14?'C155':books[dest][0])
  if(exited){await showCAD();if(solid&&id=='estribo')cad.highlight('8-104-308-177')}
 }
 $('animated3d').onclick=()=>{if(mode=='model'&&live3){live3.config();return}mode='model';buildView()}
 $('lid3').onclick=()=>{
  const enabled=$('lid3').getAttribute('aria-pressed')!='true'
  $('lid3').setAttribute('aria-pressed',String(enabled))
  live3?.showThroughLid(enabled)
 }
 $('reset3').onclick=()=>live3?.config()
 $('zoomIn3').onclick=()=>live3?.zoom(1.35)
 $('zoomOut3').onclick=()=>live3?.zoom(1/1.35)
 $('gSource').onclick=()=>openSource()
 $('playView').onclick=()=>{mode='anime';buildView()}
 $('paperView').onclick=()=>{mode='paper';buildView()}
 $('stepIndex').onclick=()=>{
  let resume=playing||index<0;pause();$('choices').replaceChildren()
  list().forEach(([id,z,pg,h],i)=>{
   let b=button($('choices'),'<small>'+pad(i+1)+'</small>'+h,()=>{$('chapters').onclose=null;$('chapters').close();go(i,resume)})
   b.setAttribute('aria-current',String(i==index))
  })
  $('chapters').onclose=()=>{if(resume&&on()&&index>=0)play()};$('chapters').showModal()
  $('choices').children[Math.max(0,index)].scrollIntoView({block:'center'})
 }
 function key(e){
  if($('chapters').open||e.target.tagName=='SELECT')return
  if(e.key=='Escape'&&index>=0)return aux?go(index,false):home()
  if(index<0)return
  if(e.code=='Space'&& !e.target.closest('button')){e.preventDefault();$('gPlay').click()}
  if(e.target.tagName=='INPUT')return
  if(e.key=='ArrowLeft')$('stepBack').click()
  if(e.key=='ArrowRight')$('stepForward').click()
  if(e.key==','||e.key=='.'){pause();seek(Math.max(0,Math.min(1,(seconds+(e.key=='.'?1:-1)/60)/length())))}
 }
 return {home,explore,key,on,roce(){routeId=1;go(list().findIndex(r=>r[0]=='retira'),false,0,'roce')},asb(){routeId=0;go(stationIndex(3),false,0,true)},context(){$('stationProcess').hidden=zone<1||zone>12||!paths[0].some(s=>s[1]==zone&&s[0]!='mapa');if(index<0){
   $('guidedBack').innerHTML=back+'Inicio'
   $('guidedBack').title='Regresar a los recorridos'
   $('guidedBack').removeAttribute('aria-current')
  }},start(i,k=0,auto=false){routeId=i;go(k,auto)},renderAt(i,k,t){if(routeId!==i||index!==k){routeId=i;go(k,false)}seconds=t*length();progress()}}
})()
