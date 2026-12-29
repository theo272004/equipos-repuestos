// Instantes de lectura en el corte, expresados como fracción de la escena.
const momentoContacto={vacio:.56,comprime:.24,traspaso:.49,rechazo:.54,retira:.49,cierra:.55,falta:.54,sale:.34,limpia:.54}
function detalleContacto(id,t){
 if(id=='vacio'&&t>=.25&&t<=.79)return {texto:'Vacío en el cuerpo · La tapa se apoya en el segmento superior'}
 if(id=='comprime')return {texto:'El punzón comprime el polvo contra la corredera. El disco avanza con el punzón retirado.'}
 if(id=='traspaso'&&t>=.31&&t<=.59)return {texto:'Punzón sobre la dosis · Corredera abierta antes de la transferencia'}
 if(id=='retira'&&t>=.32&&t<.58)return {texto:'La punta del botador toca el fondo de la cápsula entera'}
 if(id=='rechazo'&&t>=.29&&t<.7)return {texto:'La punta entra en la tapa abierta. La tapa permanece en el segmento.'}
 if(id=='cierra'&&t>=.18&&t<=.68)return {texto:'Pasador → cuerpo lleno → tapa → contrasoporte'}
 if(id=='falta'&&t>=.35&&t<=.68)return {texto:'Sin cuerpo, falta la transmisión de carga hacia el contrasoporte'}
 if(id=='sale'&&t>=salidaFases.toque&&t<=salidaFases.libera)return {texto:'El expulsor apoya en el fondo y levanta la cápsula cerrada'}
 if(id=='sale'&&t>=salidaFases.libera)return {texto:t<salidaFases.aterriza?'La cápsula libra el segmento y cae hacia la canaleta':'La cápsula se apoya y desliza sobre la pendiente'}
 if(id=='limpia'&&t>=.36&&t<.74)return {texto:'El aire arrastra residuos · Las toberas pertenecen a la variante reforzada'}
 return null
}
// Secciones didácticas, en coordenadas gráficas. Las cotas y los tiempos no son de máquina.
function seccion(id,t,caso){
 const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
 const f=(a,b)=>smooth((t-a)/(b-a)),pulse=(a,b,c,d)=>f(a,b)-f(c,d),p=(a,b,c,d)=>a+(b-a)*f(c,d)
 const ink='#232624',paper='#fff',hatch='url(#raya)',gold='#a8580e',fill='#f9d08c',steel='#e6e7e4',grain='url(#grano)'
 const g=(x,y,el,s=1,r=0,alpha=1)=>'<g transform="translate('+x+' '+y+') rotate('+r+') scale('+s+')" opacity="'+alpha+'">'+el+'</g>'
 const a=(d,bg='none',st=ink,w=1.8,extra='')=>'<path d="'+d+'" fill="'+bg+'" stroke="'+st+'" stroke-width="'+w+'" '+extra+'/>'
 const rect=(x,y,w,h,bg=hatch,rx=0,st=ink,l=1.7)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+rx+'" fill="'+bg+'" stroke="'+st+'" stroke-width="'+l+'"/>'
 const text=(x,y,z,anchor='middle',size=18,c=ink,w=500)=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" text-anchor="'+anchor+'" font-weight="'+w+'" fill="'+c+'" stroke="none">'+z+'</text>'
 const pin=(x,y,w,h,base=false)=>rect(x-w/2,y,w,h,'#373b38',1)+(base?rect(x-w*2,y+h,w*4,14,'#373b38',1):'')
 const call=(x,y,title,left=true,ty=y)=>{let q=left?182:638;return a('M'+x+' '+y+' L'+(q+(left?24:-24))+' '+ty+' H'+q,'none','#72776f',1.2)+'<circle cx="'+x+'" cy="'+y+'" r="3" fill="#434942" stroke="white"/>'+text(q+(left?-9:9),ty+6,title,left?'end':'start',17)}
 const arrow=(x,y,len,angle=0,v=1)=>g(x,y,a('M0 0 V'+(len-4),'none',gold,2.7)+a('M-6 '+(len-10)+' L0 '+len+' L6 '+(len-10),'none',gold,2.7),1,angle,v)
 const air=(x,y,len,ang=0)=>g(x,y,a('M0 0 V'+(len-7),'none','#686c66',3,'stroke-dasharray="5 7" stroke-dashoffset="'+(-t*210)+'"')+a('M-6 '+(len-10)+' L0 '+len+' L6 '+(len-10),'none','#686c66',2.6),1,ang)
 const top=(x,y,mark=true)=>g(x,y,a('M-36 7 V-45 A36 36 0 0 1 36 -45 V7 Z',mark?fill:'#f4f4f2',mark?gold:ink,2.6)+a('M-31 2 V-45 A31 31 0 0 1 31 -45 V2',mark?'#fff1d8':'white',mark?gold:ink,1.4)+a('M-36 -4 H-31 M31 -4 H36','none',ink))
 const bot=(x,y,dose=false,mark=true)=>g(x,y,a('M-29 -18 V60 A29 29 0 0 0 29 60 V-18 H24 V60 A24 24 0 0 1 -24 60 V-18 Z',mark?fill:steel,mark?gold:ink,2.2)+(dose?rect(-22,5,44,69,grain,8):''))
 const cap=(x,y,rot=0,s=1,dose=false,mark=true)=>g(x,y,bot(0,0,dose,mark)+top(0,0,mark),s,rot)
 const seg=(x,y=230,upper=true,lower=true)=>g(x,y,(upper?rect(-135,-91,97,102)+rect(38,-91,97,102):'')+(lower?[-1,1].map(s=>g(0,0,a('M'+30*s+' 22 H'+135*s+' V209 H'+14*s+' V177 H'+30*s+'Z',hatch))).join(''):''))
 const axis=(x,y=56,h=429)=>a('M'+x+' '+y+'v'+h,'none','#979b95',1.1,'stroke-dasharray="14 5 2 5"')
 const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
 const note=(x,y,txt,sel=false)=>text(x,y,txt,'middle',18,sel?gold:ink,600)
 const contacto=(x,y,dir=0)=>g(x,y,'<circle r="11" fill="#fff2d8" fill-opacity=".7" stroke="'+gold+'" stroke-width="2"/><circle r="3" fill="'+gold+'" stroke="white"/>'+a('M0 24V12 M-4 17L0 12 4 17','none',gold,2),1,dir)
 let draw='',cue=''
 const set=(s,c)=>{draw=s;cue=c}
 const no=caso==1,late=caso==2
 if(id=='tolva'){
 let z=8*Math.sin(t*25),k=1-f(.36,.49)
 set(a('M212 37V235 L430 305H517 V140 H504 V273 H443 L226 208 V37 Z',hatch)+a('M226 208 L438 278H504V170H226Z','#fafaf8','none')+
 seq(4,row=>seq(6,i=>cap(253+i*42,61+row*30,-64+(row+i)%3*14,.185,false,false)))+
 seq(3,i=>cap(252+i*43,182+i*14,-65,.22,false,false))+
 g(0,z,rect(429,309,21,185)+rect(493,309,21,185)+rect(418,455,48,12,ink))+
 rect(515,241,14,71*k+.2,steel,1)+a('M519 308 H545 V488 H516','none',ink,2)+
 cap(471,417+z,0,.45,false,false)+cap(471,337+z,180,.45,false,false)+
 cap(p(391,471,.1,.48),p(216,261,.05,.49)+f(.51,.86)*24,105+75*f(.2,.62),.42)+
 call(219,96,'Depósito')+call(512,227,'Compuerta',false,198)+call(511,350,'Almacén',false,350)+call(431,464,'Bloqueo')+arrow(564,332,75,0)+arrow(582,407,75,180),
 t<.43?'Las cápsulas entran cerradas.':'El almacén se mueve y las guía en vertical.')
 }
 if(id=='bloqueo'){
 let z=20*pulse(.03,.27,.76,.98),d=f(.32,.66),k=42*pulse(.24,.33,.48,.65)
 set(g(0,z,rect(323,22,48,248)+rect(449,22,48,248)+cap(410,44+62*d,0,.67,false,false)+cap(410,165+54*d,0,.67,false,false)+rect(310-k,245,79,12,ink)+rect(431+k,245,79,12,ink))+
 rect(308,313,62,170)+rect(450,313,62,170)+rect(308,483,204,23)+rect(231,373,138,56,steel)+
 cap(410,307+108*d,180,.73)+call(348,103,'Guía')+call(489-k,251+z,'Bloqueo',false)+call(278,397,'Corredera')+call(488,474,'Clasificador',false)+arrow(556,287,109),
 t<.32?'El almacén baja con la corredera retirada.':t<.63?'El bloqueo deja pasar una cápsula.':'La siguiente queda retenida en la guía.')
 }
 if(id=='orienta'){
 const u=f(.13,.7),v=f(.66,.92)
 set([0,1].map((j)=>{let y=148+247*j
 return note(129,y-66,j?'Tapa abajo':'Tapa arriba',!!j)+g(0,y,rect(201,-18,109+116*u+62*v,36,hatch)+rect(315,82,300,18)+rect(427,-74,143,18)+rect(427,56,143,18)+
 cap(352+102*u+80*v,(j?-1:1)*16*Math.sin(u*Math.PI),j?180+90*u:-90*u,.81,false,!!j)+arrow(221,0,61,-90)+text(659,6,'Cuerpo →','middle',17,ink))}).join('')+a('M84 267 H736','none','#d6d6d1',1)+text(497,48,'Estrechamiento','middle',17),
 t<.24?'La ranura admite el cuerpo, pero retiene la tapa.':t<.72?'El avance de la corredera orienta ambos casos.':'El cuerpo queda delante en los dos casos.')
 }
 if(id=='asiento'){
 let x=p(343,513,.08,.43),y=p(159,325,.56,.86)
 set(seg(513,324,true,false)+rect(378,347,105,120)+rect(543,347,105,120)+rect(220,201,255,23)+rect(219,140,Math.min(210,x-87-219)-40*f(.43,.62),36,hatch)+rect(490,30+118*f(.46,.86),46,89,steel)+cap(x,y,-90+90*f(.43,.6))+
 call(270,211,'Bloque')+call(512,65+118*f(.46,.86),'Guía',false,86)+call(403,283,'Seg. superior')+call(411,401,'Seg. inferior')+arrow(595,150,60),t<.46?'La corredera avanza bajo la guía.':'El cuerpo entra primero. La cápsula sigue cerrada.')
 }
 if(['vacio','fallo'].includes(id)){
 let u=f(.25,.71),fail=id=='fallo'
 set(seg(410)+rect(275,449,96,54)+rect(449,449,96,54)+pin(410,319+88*u,18,189-73*u,true)+bot(410,230+(fail?0:88*u))+top(410,230)+air(383,458,56)+air(437,458,56)+arrow(586,307,83)+
 call(377,192,'Tapa')+call(438,283+(fail?0:88*u),'Cuerpo',false,300)+call(409,442,'Pasador')+call(518,479,'Zapata de vacío',false,468)+call(511,174,'Seg. superior',false,144)+call(307,312,'Seg. inferior')+(u>0&&!fail?contacto(374,230,90)+contacto(446,230,-90):''),
 t<.25?'La zapata aplica vacío desde abajo.':fail?'El cuerpo sigue unido a la tapa.':t<.71?'El cuerpo baja. La tapa queda retenida.':'La boca del cuerpo queda abierta hacia arriba.')
 }
 if(id=='linea'){
 let entry=id=='linea',m=f(.22,.8)
 set(rect(146,97,528,338,'#f9f9f7',12)+rect(154,105,512,322,'none',9,'#92958e',1)+
 seq(2,j=>seq(5,i=>{let x=206+i*102,y=192+j*148;let k=entry?(j?m:1):(j?1-m:0)
 return '<circle cx="'+x+'" cy="'+y+'" r="35" fill="url(#raya)"/><circle cx="'+x+'" cy="'+y+'" r="30" fill="white"/>'+
 g(x,y,'<circle r="28" fill="'+(!j&&i==2?fill:steel)+'" stroke-width="1.6"/><path d="M-17 -7 Q-12 -20 2 -18" fill="none" stroke="white" stroke-width="4"/>',(!j&&i==2&&late&&!entry)?1:Math.max(.001,k),0,(!j&&i==2&&late&&!entry)?1:k)
 }))+rect(371,153,78,78,'none',8,gold,2.6)+
 text(117,199,'Línea 1','end')+text(117,347,'Línea 2','end')+note(410,60,entry?'Tu cápsula':late?'Tapa retenida':'Tu alojamiento vacío',true)+a('M410 72V146','none',gold,1.6)+
 text(410,489,'Vista superior · detalle de las dos filas','middle',17),
 entry?'La segunda fila se alimenta por separado.':'La otra fila expulsa sus cápsulas conformes.')
 }
 if(id=='sonda'){
 let u=pulse(.13,.48,.7,.91)
 set([0,1].map(j=>g(238+344*j,0,seg(0,356,true,false)+(j?'':(no?bot(0,356):'')+top(0,356))+g(0,118+u*(j?135:82),rect(-93,-51,186,54)+pin(0,3,15,72))+arrow(112,113,105)+note(0,479,j?'Sin tapa':'Tapa presente',!j))).join('')+text(410,42,'Pasadores de exploración'),
 t<.47?'Cada pasador explora un alojamiento.':'El control recibe la posición de las tapas.')
 }
 if(['libre4','sin4','sin5','libre6','sin6','libre8','alinea'].includes(id)){
 let m=id=='alinea'?1-f(.18,.77):id.endsWith('4')?f(.15,.8):1
 let x=410-152*m,y=410+152*m,dose=['libre6','libre8','alinea'].includes(id)
 set(axis(y)+seg(x,230,true,false)+seg(y,230,false,true)+(no?bot(x,230):bot(y,318,dose))+top(x,230)+
 call(x-67,171,'Seg. superior',true,106)+call(y+63,363,'Seg. inferior',false,445)+
 (m>.65?note(536,87,no?'Sin cuerpo':dose?'Cuerpo lleno':'Boca libre',true)+arrow(y,102,127):'')+
 (id=='alinea'?arrow(296,91,96,-90):''),
 id=='alinea'?'El segmento superior vuelve sobre el inferior.':no?'El orificio inferior está vacío.':dose?'El cuerpo conserva la dosis. La tapa viaja aparte.':'La boca queda libre para el llenado.')
 }
 if(id=='polvo'){
 let z=f(.22,.72)
 set(a('M278 38 L380 192 V282 H393 V188 L292 38 Z',hatch)+a('M542 38 L440 192 V282 H427 V188 L528 38 Z',hatch)+a('M319 87 H501L427 192V269H393V192Z',grain)+
 rect(405,30,10,247,steel)+seq(9,i=>{let y=63+i*23;let w=Math.min(43,14+Math.max(0,130-y)/3);return a('M'+(410-w)+' '+y+'q'+w+' '+(17*Math.cos(t*31+i))+' '+w*2+' 18','none',ink,4)})+
 rect(218,293,21,131)+rect(581,293,21,131)+rect(219,411,382,32)+
 seq(4,i=>rect(247+91*i,410,48,36,grain,1))+rect(234,446,352,10,ink)+
 a('M239 411 L239 '+(396-42*z)+' Q312 '+(421-48*z)+' 403 '+(359-44*z)+' Q500 '+(397-28*z)+' 581 '+(398-39*z)+' V411 Z',grain)+
 seq(13,i=>'<circle cx="'+(410+12*Math.sin(54*i))+'" cy="'+(278+(t*325+41*i)%(74-30*z))+'" r="2.4" fill="#756749" stroke="none"/>')+
 rect(302,271,31,78,steel,2)+call(312,89,'Depósito')+call(416,146,'Tornillo',false)+call(311,302,'Sensor')+call(593,351,'Anillo',false)+call(556,433,'Disco',false,465)+arrow(462,228,74),
 t<.47?'El tornillo transporta el producto.':'Se mantiene una reserva de polvo sobre el disco.')
 }
 if(id=='comprime'){
 let u=Math.min(4.999,f(.04,.93)*5),i=Math.floor(u),j=u-i,b=smooth((j-.15)/.31)-smooth((j-.53)/.26),mx=i+(i==4?0:smooth((j-.8)/.2)),depth=109+i*6,punta=203+b*depth,y=Math.min(67-i*6,373-203-depth*smooth((j-.15)/.31))
 set(note(410,47,'Recorrido de un taladro del disco')+
 seq(5,n=>{let x=146+132*n,s=n===i,v=s?b:0,depth=109+n*6
 return g(x,0,text(0,98,'Punto '+(n+1),'middle',18,s?gold:ink,s?700:400)+rect(-62,377,124,13,ink)+
 rect(-14,122,28,63+v*(depth),steel)+rect(-27,185+v*(depth),54,18,s?fill:steel)+
 (s?arrow(46,142,80):''))})+
 '<clipPath id="travel"><rect x="78" y="250" width="662" height="126"/></clipPath><g clip-path="url(#travel)">'+seq(7,n=>rect(45+132*(n+mx-i)-132,258,70,115))+rect(119+132*mx,373-y,54,y,grain,3,gold,2.6)+'</g>'+
 a('M140 429H680 M667 420L680 429L667 438','none',ink,1.6)+
 text(410,477,'Fondo cerrado por las correderas','middle',18)+(punta>=373-y-.1?contacto(146+132*mx,373-y,180):''),
 'Compresión '+(i+1)+' de 5 · '+(j<.47?'baja el pistón':j<.81?'se retira el pistón':i==4?'dosis formada':'avanza el disco'))
 }
 if(id=='traspaso'){
 let k=pulse(.12,.29,.81,.95),z=pulse(.31,.54,.58,.76),dosis=177+215*f(.31,.54)
 set(rect(236,139,144,108)+rect(440,139,144,108)
 +rect(275,329,104,167)+rect(441,329,104,167)+bot(410,389)+rect(388,dosis,44,68,grain,5,gold,2)+
 rect(397,55,26,101+215*z,steel)+rect(385,155+215*z,50,21,steel)+rect(290-100*k,251,170,12,ink)+
 call(414,97,'Pistón',false)+call(310,181,'Disco')+call(329-100*k,257,'Corredera')+call(436,419,'Cuerpo',false)+
 arrow(484,273,46)+(t>=.31&&t<=.58?contacto(410,dosis,180):''),
 t<.27?'Se abre la corredera bajo el taladro.':t<.58?'El pistón transfiere la dosis al cuerpo.':t<.8?'El pistón se retira.':'La corredera vuelve a cerrar el fondo.')
 }
 if(id=='rechazo'||id=='retira'){
 const rise=f(.32,.58),sweep=f(.60,.97),ret=f(.74,.94),ejeY=333-94*rise
 const punta=444-22*f(.26,.32)-94*rise+116*ret
 const ducto=a('M-156 150H38V161H-156Z',hatch)
 const boca='<clipPath id="bocaRechazo"><rect x="-156" y="145" width="290" height="288"/></clipPath>'
 set([0,1].map(j=>g(236+j*344,0,axis(0,66,383)+ducto+seg(0,333,true,false)+
 pin(0,j?punta:444-167*pulse(.26,.58,.73,.94),19,j?506-punta:62+167*pulse(.26,.58,.73,.94),true)+
 (j?boca+'<g clip-path="url(#bocaRechazo)">'+cap(-198*sweep,ejeY,0,1,false,no)+'</g>':top(0,333,!no))+
 (j&&t>=.32&&t<=.58?contacto(0,punta):'')+
 (t>=.58?air(-32,197,104,90):'')+arrow(77,482,76,180)+
 note(0,103,j?'Sin separar':'Tapa correcta',j==no))).join('')+text(410,533,'Estribo de expulsión','middle',17),
 t<.32?'El estribo se acerca a la cápsula.':t<.60?'Solo se levanta la cápsula intacta.':'El fondo libra el borde. La aspiración retira la cápsula entera.')
 }
 if(id=='cierra'||id=='falta'){
 let u=pulse(.17,.53,.68,.96),v=f(.17,.53),bad=id=='falta'
 set(seg(410)+rect(275,67,270,82)+rect(381,105,58,44,(!bad&&v>.93&&u>.9)?fill:steel)+
 pin(410,407-88*u,20,88+88*u,true)+(!bad?bot(410,318-88*v,true):'')+top(410,230)+
 call(319,102,'Contrasoporte')+call(426,120,'Sensor',false,104)+call(379,196,'Tapa')+call(407,452,'Pasador',false,458)+
 arrow(588,424,112,180)+(!bad&&t>=.17&&t<=.68?contacto(410,407-88*v)+contacto(410,149,180):'')+(!bad?call(435,371-88*v,'Cuerpo',false,302):text(592,340,'Sin cuerpo','start',17,gold)),
 bad?'Falta la presión del conjunto sobre el sensor.':t<.52?'El pasador eleva el cuerpo lleno.':t<.71?'La tapa recibe el cuerpo. Se acciona el sensor.':'El pasador vuelve a bajar.')
 }
 if(['sale','linea2','retenida','retiene'].includes(id)){
 const pass=id!='retiene',pose=poseCorteSalida(pass?t:0),r=rampaSalida,piso=x=>r.y+(x-r.inicio)*r.pendiente
 const tocando=pass&&t>=salidaFases.toque&&t<=salidaFases.libera
 const sobreCanal=pass&&t>=salidaFases.aterriza&&pose.contacto[0]<r.fin
 const clip='<clipPath id="salidaCorte"><rect x="-160" y="-80" width="525" height="540"/></clipPath>'
 set(g(330,103,seg(0,262)+
 a('M'+r.inicio+' '+piso(r.inicio)+'L'+r.fin+' '+piso(r.fin)+'v'+r.espesor+'L'+r.inicio+' '+(piso(r.inicio)+r.espesor)+'Z',hatch)+
 pin(0,pose.punta,19,463-pose.punta,true)+
 (pass?clip+'<g clip-path="url(#salidaCorte)">'+cap(pose.x,pose.y,pose.angulo*180/Math.PI,1,true)+'</g>':top(0,262))+
 (tocando?contacto(0,pose.punta):'')+(sobreCanal?contacto(...pose.contacto,180):''))+
 a('M330 507H215','none','#72776f',1.2)+text(205,513,'Expulsor','end',17)+
 a('M246 316H214','none','#72776f',1.2)+text(204,322,'Segmento','end',17)+
 a('M536 287L566 236H604','none','#72776f',1.2)+text(614,242,'Canaleta común','start',17),
 !pass?'El expulsor queda abajo. La tapa permanece en el segmento.':
 t<salidaFases.toque?'El expulsor se acerca al fondo de la cápsula.':
 tocando?'El expulsor y la cápsula suben juntos.':
 t<salidaFases.aterriza?'La cápsula libra el borde antes de girar.':
 'La cápsula se apoya en la pendiente y desliza hacia la salida.')
 }
 if(id=='roce'){
 const avance=f(.12,.69),y=390-130*avance
 set(note(220,60,'Botador centrado')+note(600,60,'Botador desviado · hipótesis',true)+
 [0,1].map((j)=>g(j?600:220,0,
  rect(-116,206,95,92)+rect(21,206,95,92)+axis(0,100,365)+
  (j?a('M-8 '+(y+100)+' Q-6 '+(y+35)+' 7 '+y+' H21 Q7 '+(y+36)+' 8 '+(y+100)+'Z',steel):pin(0,y,16,100))+
  (j&&y<302?contacto(21,Math.max(209,y+2),-90):'')+
  note(0,518,j?'Roce lateral posible':'Holgura a ambos lados',!!j))).join(''),
 y<302?'La desviación consume la holgura y la punta toca el borde.':'Ambos botadores suben por debajo del alojamiento.')
 }
 if(id=='limpia'||id=='aspira'){
 let u=pulse(.16,.41,.72,.94),v=f(.33,.65),suction=f(.66,.97),bad=id=='aspira'
 set(seg(410,241)+a('M201 24H548V57H534V38H201Z',hatch)+
 air(326,71,102,90)+air(326,109,102,90)+
 (bad?g(410-254*suction,241-114*v,top(0,0),1,0,1-smooth((suction-.72)/.28)):'')+
 seq(9,i=>{let z=smooth((t-.1-.033*i)/.52);return g(410+15*Math.sin(1.3*i+4*z)-157*z**7,344+i*9-z*(268+i*9),rect(-3,-2,6,4,'#73664d'),1,300*z,1-z**6)})+
 g(410,471-155*u,rect(-10,0,20,206,ink)+rect(-3,0,6,204,paper)+rect(-48,184,96,11,ink))+
 (u>.6?air(410,297,115,180):'')+call(508,44,'Aspiración',false,64)+call(323,197,'Seg. superior')+call(308,359,'Seg. inferior')+call(418,460-118*u,'Tobera',false,449),
 t<.4?'La tobera entra desde abajo.':t<.75?'El aire y la aspiración desalojan los restos.':'Los orificios quedan libres para el siguiente ciclo.')
 }
 return ['<svg xmlns="http://www.w3.org/2000/svg" font-family="Liberation Sans,Arial,sans-serif" viewBox="0 0 820 550" preserveAspectRatio="xMidYMid meet" role="img" aria-label="'+cue+'"><defs><pattern id="raya" width="9" height="9" patternUnits="userSpaceOnUse"><rect width="9" height="9" fill="#fcfcfa"/><path d="M-2 -2L11 11" fill="none" stroke="#969a94" stroke-width="1"/></pattern><pattern id="grano" width="11" height="13" patternUnits="userSpaceOnUse"><rect width="11" height="13" fill="#e9dfcd"/><path d="M1 3h2M6 7h2M3 11h2M9 1h1" stroke="#776c57" stroke-width="2"/></pattern></defs><g stroke="'+ink+'" stroke-linejoin="round" stroke-linecap="round">'+draw+'</g></svg>',cue]
}
