const titles=['Encapsuladora GKF 2600','Alimentación · Línea 1','Alimentación · Línea 2','Exploración de la tapa','Posición libre','Dosificación de polvo','Posición libre','Rechazo de cápsulas','Posición libre','Cierre y exploración','Expulsión · Línea 1','Expulsión · Línea 2','Limpieza reforzada','Accionamiento principal','Torreta y segmentos','Cabina y protecciones','Bastidor','Mando y control','Separación por vacío','Instalación eléctrica','Neumática']
const books=[
'M66 M67 M15 M16 M17','C157 M70 M71 C61 C62 C63 C66 M73 C72 C74 C77 C145 M393 M15','C61 M70 M71 C157 C62 C63 C68 M73 C70 C72 C74 M393 M15','C143 M74 M15','M67 M15 M68 M75 M79','C79 M76 C42 C80 C82 C84 C86 C88 C90 C92 C94 C96 C98 C100 C101 C140 C186 C191 C193 C46 C53 C55 C57 C59 C130 C133 C135 C137 M417 M16','M67 M16 M68 M75 M79','C105 M78 C103 M461','M67 M16 M68 M75 M79','C111 M80 C107 C109 M497 M17','C113 M81 C115 C117 C159','C159 M81 C113 C115 C117','C119 M82 C120 C123 M17','C37 C48 C51','M67 C155 C48 C51 C162 C169 C176','C25 C26 C27 C28 C30 C33','C13 C14','M94 M121 M122','M73 C74 C66 C68 C77 C149 M393','M66 M69 M17','C125 C126 C133 M69'].map(s=>s.split(' '))
const manual={15:'Equipamiento · Posiciones 1 a 4',16:'Equipamiento · Posiciones 5 a 8',17:'Equipamiento · Cierre y limpieza',66:'Vista general',67:'Distribución de las 12 estaciones',68:'Variantes de llenado',69:'Conexiones',70:'Alimentación y liberación',71:'Orientación por diámetro',73:'Separación por vacío',74:'Exploración de la tapa',75:'Pellets · Variante del manual',76:'Cinco compresiones y traspaso',78:'Tapa correcta y cápsula defectuosa',79:'Pastillas · Variante del manual',80:'Secuencia de cierre',81:'Expulsión de conformes',82:'Aspiración y soplado',94:'Dispositivos de mando',121:'Panel de mando',122:'Estructura del panel',393:'Pasadores de separación',417:'Anillo de apoyo',461:'Aspiración de rechazo',497:'Pasadores de cierre'}
const checks=[
[7,'Rechazo','Botadores doblados y roce al subir. El reporte no identifica la posición de cada botador ni la causa inicial.','Comparar rectitud, altura relativa, centrado y marcas de contacto. Revisar la fijación y la holgura de la guía.','2811','8-104-308-177'],
[10,'Expulsión · Líneas 1 y 2','Se documentó sobrecarga en la posición 10 y un cilindro dañado. Otro turno registró un pin de cilindro partido en el expulsor 2/7.','Localizar la línea y el alojamiento antes de revisar el retorno, las guías, la regleta de cilindros y la señal.','0234 0461 2215 2553 2993 3144','8-104-236-195'],
[5,'Dosificación de polvo','Se observó polvo compactado, contacto entre disco y pines y un raspador doblado en intervenciones distintas.','Revisar residuos, alineación y marcas del disco. Contrastar guías, seguidores de leva y fase con el procedimiento Bosch.','0554 0571 0950 1558 1578','8-104-233-801'],
[9,'Cierre','Los registros mencionan rechazo, ajustes de altura, cápsulas largas y domos.','Comparar altura de cierre, centrado, contrasoporte y señal de los sensores.','0175 0214 1779 2150 2501','8-104-227-073'],
[1,'Alimentación y orientación','Sujeción floja del primer almacén, desalineación y derrames.','Revisar fijación de los almacenes, bloque clasificador y entrega a los segmentos en ambas líneas.','0711 0718 0767 1490',''],
[18,'Vacío y separación','El registro del 30 de septiembre documenta una alarma de vacío y limpieza de filtros.','Comprobar filtro, zapata, estanqueidad y disponibilidad de vacío. Confirmar el resultado en planta.','1396',''],
[13,'Torreta y transmisión','Se registraron pérdida de tensión de la correa y vibración asociada a un desfase de leva.','Revisar tensión, fase, apoyos y juegos según las referencias del fabricante.','0200 0413 0575 0810','8-108-136-292'],
[12,'Limpieza de segmentos','El reporte menciona pines de soplado. No distingue la longitud ni el número de parte.','Distinguir los punzones de 71 y 78 del estribo de la estación 7. Comprobar la limpieza de los taladros.','2806','8-104-237-405'],
[17,'Electricidad y señales','Falso contacto en el conector del presostato del elevador y otras incidencias de conexión.','Identificar el circuito real y el equipo auxiliar. Verificar presión y conectores según el procedimiento de planta.','0915 1452 2810 3011','']]
const crop={C155:[29,50,143,159],C162:[29,50,143,159],C169:[29,50,143,159],C176:[29,50,143,159],C105:[24,13,260,287],C103:[9,36,217,236],C119:[64,10,234,292],C111:[137,23,146,229],C79:[79,54,88,193],C157:[38,9,281,198],C113:[70,9,193,277],C109:[21,12,391,243],C159:[64,19,311,185],C42:[32,33,305,246],C143:[25,13,374,251],C107:[72,6,172,288],C61:[6,1,418,295],C37:[5,1,416,269],C92:[28,97,160,114],C86:[28,4,175,289],C186:[36,12,101,249],C115:[9,34,411,214],C48:[11,6,406,258]}
// Cada zona usa las coordenadas relativas de la lámina, sin unidades físicas.
const points={
C105:[[82,231,'308-177','Estribo de expulsión',113,37],[216,130,'@C103','Biela y guía',46,84],[540,113,'@C103','Conjunto inferior',85,90]],
C103:[[87,97,'234-006','Biela con alojamiento',20,78],[86,50,'234-005','Tornillo calibrado',16,12],[87,62,'234-012','Arandela de ajuste',15,8],[87,160,'234-336','Anillo rascador',18,9],[87,176,'136-624','Casquillo de bolas',18,21],[87,206,'136-624','Casquillo de bolas',17,21],[110,227,'234-112','Escuadra de guía',37,26],[139,238,'054-040','Rodamiento 6001-2RS',16,14],[136,137,'160-149','Manguera de aspiración',27,136],[179,231,'160-149','Manguera de aspiración',72,22]],
C119:[[200,32,'@C121','Punzones de limpieza',53,35],[199,64,'237-408','Portatoberas',53,15],[183,80,'234-336','Anillo rascador',16,11],[183,104,'127-927','Casquillos de bolas',18,33],[264,176,'160-149','Manguera',50,95]],
C111:[[205,53,'227-073','Empujadores de cierre',51,36],[203,153,'234-133','Dispositivo portaempujador',50,56]],
C109:[[108,132,'167-613','Exploración de cierre',29,39],[231,130,'167-613','Exploración de cierre',29,39]],
C113:[[124,192,'236-195','Árboles de guía',32,56],[118,116,'100-311','Casquillos de bolas',41,49],[232,204,'@C115','Expulsión individual',57,69]],
C115:[[261,142,'236-329','Regleta de cilindros',41,40]],
C159:[[316,99,'236-530','Guía de cápsulas',94,120],[143,137,'236-530','Guía de cápsulas',96,45]],
C79:[[121,83,'@C80','Conjunto dosificador',50,32],[121,118,'235-906','Anillo de polvo',43,31],[121,145,'@C82','Anillo básico',37,21],[122,190,'@C84','Aspiración',66,56],[330,126,'@C42','Ver accionamiento',132,97]],
C42:[[187,103,'242-001','Mecanismo paso a paso',48,44],[247,165,'136-291','Correa dentada Z160',46,55],[127,85,'@C46','Accionamiento complementario',80,56]],
C92:[[109,148,'308-421','Guía de pistones',103,57]],
C86:[[110,158,'@C79','Volver al conjunto dosificador',120,74]],
C143:[[55,172,'177-881','Sensores de proximidad',32,45],[114,187,'177-881','Sensores de proximidad',36,42],[206,139,'056-194','Casquillo de bolas',29,63]],
C61:[[164,84,'@C157','Formato de clasificación',54,98],[79,171,'@C66','Bloque de separación I',54,66],[256,171,'@C68','Bloque de separación II',55,66],[390,136,'@C62','Detalle del conjunto',68,132]],
C157:[[177,80,'@C61','Estación de clasificación',58,77],[92,109,'@M71','Orientación de la cápsula',74,82],[357,159,'@M70','Alimentación',86,125]],
C155:[[138,65,'219-740','Perno enchufable',18,28],[97,104,'@M67','Abrir mapa de estaciones',113,55],[91,163,'@C48','Desplazamiento circular',108,67]],
C37:[[302,138,'@C51','Leva de segmento',152,70],[93,203,'@C42','Accionamiento de polvo',122,58]],
C186:[[89,139,'233-801','Pistón de compresión',42,198]]}
const homes=[[191,34,'Cubierta',15,'l'],[22,153,'Armario',19,'l'],[178,389,'Bastidor',16,'l'],[419,231,'Recinto de producción',14,'r'],[475,155,'Panel de mando',17,'r']]
crop.C105=[17,9,181,288];crop.C186=[17,16,396,271];crop.C111=[158,31,130,225]
points.C105=[[55,148,'308-177','Estribo de expulsión',68,23],[136,248,'@C103','Ver accionamiento inferior',88,25],[352,74,'@C103','Grupo inferior',67,60]]
points.C111=[[207,55,'234-133','Dispositivo portaempujador',46,29],[186,98,'227-073','Empujador de cierre',28,52],[204,154,'234-136','Placa de cierre con árbol',44,38]]
points.C113=[[120,198,'236-195','Árboles de guía',19,47],[120,189,'100-311','Casquillos de bolas',36,19],[120,214,'236-330','Anillos rascadores',38,14],[115,72,'210-194','Casquillos de collarín',28,10],[231,191,'@C115','Expulsión individual',44,62]]
points.C186=[[40,145,'233-801','Pistón · comprobar formato',20,229]]
points.C140=[[79,246,'236-126','Tornillo sinfín',32,79],[233,127,'236-126','Tornillo sinfín',44,81]]
points.C37=[[305,129,'@C51','Consultar leva de segmento',113,75]]
points.C143[0][0]=67;points.C143[2][1]=139
points.C42[0][0]=184;points.C42[0][1]=104
points.C105[0][1]=149
const namesFor={C105:'Estribo de expulsión',C103:'Guía, biela y aspiración',C119:'Portatoberas y punzones',C111:'Empujadores de cierre',C155:'Torreta y segmentos',C79:'Conjunto de dosificación',C143:'Exploración de la tapa',C113:'Expulsión de conformes',C159:'Guía de salida',C157:'Clasificación y orientación',C61:'Alimentación y separación',C42:'Accionamiento de polvo',C109:'Detección de cierre'}
points.C105=[
[55,149,'308-177','Estribo de expulsión',68,24],
[116,247,'307-333','Corredera de rechazo',87,19],
[133,196,'307-336','Embudo de aspiración',58,55],
[139,81,'307-136','Perno de apriete',21,51],
[139,124,'130-637','Tornillo prisionero',10,19],
[128,112,'308-204','Perno con resalto',9,10],
[133,35,'307-135','Cubierta del embudo',88,43],
[351,56,'308-177','Estribo de expulsión',39,16]]
points.C111[2]=[204,154,'234-136','Placa de cierre con árbol',44,38]
// Se usan las llamadas del despiece de la serie, no la posición de su texto.
points.C103[0]=[88,115,'234-006','Biela con alojamiento',12,75]
points.C103[1]=[88,55,'234-005','Tornillo calibrado',13,13]
points.C103[2]=[88,70,'234-012','Arandela de ajuste',11,5]
points.C103[3]=[88,156,'234-336','Anillo rascador',13,5]
points.C103[4]=[88,165,'136-624','Casquillo de bolas',12,11]
points.C119[0]=[199,29,'@C121','Punzones de limpieza',49,21]
points.C119[1]=[199,43,'237-408','Portatoberas',49,8]
points.C119[2]=[185.5,79,'234-336','Anillo rascador',13,9]
points.C119[3]=[185.5,104,'127-927','Casquillos de bolas',14,34]
points.C119[4]=[280,168,'160-149','Manguera',21,65]
points.C119.push([199,64,'@C123','Ver bloque de limpieza',48,10])
points.C143[2]=[205,206,'056-194','Casquillo de bolas',17,24]
points.C143.push([205,101,'233-316','Anillo rascador',16,10],[76,220,'136-531','Muelle de compresión',8,14])
points.C113[0]=[131.3,167,'236-195','Árbol de guía',8,32]
points.C113[1]=[119,205,'100-311','Casquillos · cotejar referencia',24,18]
points.C113[2]=[131,187.4,'236-330','Anillo rascador',6,5]
points.C113[3]=[122,72,'210-194','Casquillos de collarín',23,12]
points.C159=[[320,77,'236-530','Guía de cápsulas',53,37],[137,83,'236-530','Guía de cápsulas · posición 1',40,26]]
points.C109=[[109,133,'167-613','Sensores de cierre',21,22],[231,125,'167-613','Sensores de cierre',21,22],[105,206,'137-943','Muelle de compresión',6,6],[105,221,'136-533','Casquillo de collarín',6,5],[105,229.5,'136-532','Casquillo deslizante',6,5],[88,203,'127-897','Muelle de compresión',6,11],[85,35,'178-981','Caja de aparatos',10,16],[85,46,'168-338','Enchufe',10,6],[100.5,124,'180-642','Cable del sensor',4,10]]

manual[72]='Eliminación automática de anomalías (ASB)'
const $=id=>document.getElementById(id),stage=$('stage'),layer=$('layer'),plate=$('plate'),body=$('body')
const icon=path=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+path+'"/></svg>'
const arrow=icon('M3 12H21 M14 5L21 12 14 19'),back=icon('M21 12H3 M10 5L3 12 10 19'),chev=icon('M9 6L15 12 9 18'),cube=icon('M12 2L22 7.5V17L12 22 2 17V7.5Z M2 7.5L12 13 22 7.5 M12 13V22'),search=icon('M16.5 16.5L22 22 M18.5 10.5a8 8 0 1 1-16 0 8 8 0 1 1 16 0')
$('three').innerHTML=cube+'3D';$('index').innerHTML=search+'Piezas';$('full').innerHTML=icon('M4 9V4H9 M15 4H20V9 M4 15V20H9 M15 20H20V15');$('close').innerHTML=icon('M5 5L19 19M19 5L5 19')
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.()
const data=window.ATLAS||await (await fetch('datos.json')).json(),{groups,rows,history:events,codes,local,clas}=data
rows.push(...data.notas)
const files=window.FILES||{},asset=(p)=>files[p]||p,byPage={},byCode={},outline=[]
const groupOf=r=>groups[r[0]]
for(let [k,g] of Object.entries(groups)){g.key=k;byCode[g.id]=g;g.plans.forEach(i=>byPage['C'+i]=g)}
const ab=r=>r[9]=='A'?'A · Pieza de desgaste':r[9]=='B'?'B · Pieza de recambio':''
const getk=x=>x[0]=='T'?(x=='T2'?'Clasificación de repuestos Bosch':'Lista de repuestos Bosch'):x[0]=='M'?manual[x.slice(1)]:namesFor[x]||byPage[x]?.name||x
const toSheet=(s)=>books.findIndex((a,i)=>i&&a.includes(s))
const esc=t=>String(t??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const norm=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'')
let full=false;let zone=0,page='M66',W=500,H=424,Z=1,base=1,X=0,Y=0,selected=null,seq=0,activeTab='',cad=null,solid=false,stack=[],depth=0,loaded=false,detailMode=false,filter='',scope='all'
const mapStations=()=>page=='M67'&&zone==14
function node(tag,parent,css,html){const e=document.createElement(tag);if(css)e.className=css;if(html!=null)e.innerHTML=html;parent.append(e);return e}
function button(parent,txt,fn,css){let b=node('button',parent,css,txt);b.onclick=fn;return b}
function rec(x){return rows.find(r=>r[2]==x&&groupOf(r).plans.includes(+page.slice(1)))||rows.find(r=>r[2]==x)}
function resolve(x){return rows.find(r=>r[2].endsWith(x)&&groupOf(r).plans.includes(+page.slice(1)))||rows.find(r=>r[2].endsWith(x))}
function coords(){return [stage.clientWidth,stage.clientHeight]}
function frame(spot,animated=true){
 if(solid||!loaded)return
 let [w,h]=coords(),home=page=='M66',small=w<750,margin=small?14:46
 let area=spot||(full?null:crop[page])||[0,0,W,H], [x,y,a,b]=area
 if(spot&&page[0]=='T'){x=45;y=Math.max(10,y-122);a=505;b=245}
 else if(spot){a=Math.max(a*1.56,55);b=Math.max(b*1.65,45);x-=a/2;y-=b/2}
 let usable=w-margin*(home&&!small?8:1),vh=h-(h<330?25:66)
 base=Math.max(.03,Math.min(usable/a,vh/b));Z=base;X=w/2-(x+a/2)*Z;Y=h/2-(y+b/2)*Z
 apply(animated);labels()
}
function apply(anim){
 layer.style.transition=anim?'transform .42s cubic-bezier(.22,.7,.2,1),width .42s,height .42s':'none'
 layer.style.width=W*Z+'px';layer.style.height=H*Z+'px'
 if(selected){let [a,b,c,d]=selected;Object.assign($('pick').style,{left:((a-c/2)*Z)+'px',top:((b-d/2)*Z)+'px',width:c*Z+'px',height:d*Z+'px',borderWidth:'1px'})}
 let cropNow=crop[page]
 plate.style.clipPath=cropNow&&!full&&!detailMode&&Math.abs(Z-base)<.001?'inset('+[cropNow[1],W-cropNow[0]-cropNow[2],H-cropNow[1]-cropNow[3],cropNow[0]].map(t=>Math.max(0,t*Z)+'px').join(' ')+')':'none'
 layer.style.transform='translate('+X+'px,'+Y+'px)'
 $('reset').hidden=!(detailMode||Math.abs(Z-base)>.001||Math.abs(X+Z*W/2-stage.clientWidth/2)>5||crop[page])
 if(!full&&crop[page]&&!detailMode&&Math.abs(Z-base)<.001)$('reset').textContent='Lámina completa';else $('reset').textContent='Ajustar vista'
 if(page[0]=='C'&&Z*W>2850)hires()
}
function hires(){
 const img=plate.querySelector('img');if(!img||img.dataset.full)return;img.dataset.full=1
 const src=asset('recursos/'+page+'.png'),test=new Image();test.onload=()=>{if(img.isConnected)img.src=src};test.src=src
}
function origin(){full=false;selected=null;detailMode=false;$('pick').hidden=true;frame(null)}
$('reset').onclick=()=>{if($('reset').textContent=='Lámina completa'){full=true;selected=null;detailMode=false;frame();clearLabels()}else origin()}
function clearLabels(){$('tags').replaceChildren();$('wires').replaceChildren()}
const mapNames=['Alimentación I','Alimentación II','Exploración','Libre · 04','Polvo','Libre · 06','Rechazo','Libre · 08','Cierre','Salida I','Salida II','Limpieza']
function labels(){
 clearLabels()
 if(solid||detailMode||!loaded)return
 const [w,h]=coords()
 if(w<740||h<350)return
 const add=(u,v,side,title,fn,targetY=Y+v*Z)=>{
  const x=X+u*Z,y=Y+v*Z,left=side=='l',bd=crop[page]||[0,0,W,H],a=left?X+bd[0]*Z-20:X+(bd[0]+bd[2])*Z+20
  if(a<0||a>w)return
  const b=button($('tags'),esc(title),fn,left?'left':'');b.style.left=a+'px';b.style.top=targetY+'px'
  if(b.offsetWidth>(left?a:w-a)-8){b.remove();return}
  let line=document.createElementNS('http://www.w3.org/2000/svg','path')
  line.setAttribute('d','M'+x+' '+y+' L'+(left?a+14:a-14)+' '+targetY+' H'+a)
  $('wires').append(line)
 }
 if(!full&&crop[page]&&points[page]){
 const chosen={C105:[[0,'l'],[1,'r'],[2,'r'],[3,'r'],[6,'l']],C103:[[0,'l'],[2,'r'],[5,'l'],[6,'r'],[7,'r']],C111:[[0,'r'],[1,'l'],[2,'r']],C119:[[0,'l'],[1,'r'],[3,'l'],[4,'r']],C79:[[0,'r'],[1,'l'],[2,'r'],[3,'l']],C113:[[0,'l'],[3,'l'],[4,'r']],C155:[[0,'r'],[1,'l'],[2,'r']],C42:[[0,'l'],[1,'r']],C92:[[0,'l']],C157:[[0,'r'],[1,'l']],C159:[[0,'r'],[1,'l']],C143:[[0,'l'],[2,'r']],C61:[[0,'l'],[3,'r']],C109:[[0,'l'],[2,'l'],[6,'l']]}
 for(let [j,side] of chosen[page]||[]){let h=points[page][j];add(h[0],h[1],side,h[3],()=>{let a=hit(h[0],h[1]);if(a)a[1]()})}
 }
 if(page=='M66'&&zone==0)for(let [x,y,t,z,s] of homes)add(x+(s=='l'?-11:11),y,s,t,()=>enter(z))
}
function pickStation(x,y){
 let u=x-317,v=y-215,angle=Math.atan2(u,-v)
 if(y<127&&x>156&&x<357)return x<262?1:2
 if(x<214&&y>184&&y<310)return y<249?11:10
 if(x<181||Math.hypot(u,v)<31||Math.hypot(u,v)>206)return null
 return 1+(Math.round(angle*6/Math.PI)+13)%12
}
function hit(x,y){
 if(x<0||x>W||y<0||y>H)return null
 if(page[0]=='T'){
 let r=rows.find(r=>'T'+r[6]==page&&x>50&&x<543&&y>=r[8]-2&&y<r[8]+18)
 if(r)return [r[3],()=>piece(r,null,null,false,true)]
 }
 if(page=='M66'&&zone==0){
 let near=homes.find(q=>Math.hypot(q[0]-x,q[1]-y)<24)
 let i=near?.[3]??(x>365&&y<220?17:x<141&&y>63?19:y>281?16:y<87?15:14)
 return [titles[i],()=>enter(i)]
 }
 if(page=='M67'){let i=pickStation(x,y);if(i)return [String(i).padStart(2,'0')+' · '+titles[i],()=>enter(i)]}
 if(crop[page]&&!detailMode&&!full&&Math.abs(Z-base)<.001){let [a,b,w,h]=crop[page];if(x<a||x>a+w||y<b||y>b+h)return null}
 let h=points[page]?.filter(([u,v,code,t,a,b])=>Math.abs(x-u)<a/2&&Math.abs(y-v)<b/2).sort((a,b)=>Math.hypot(a[0]-x,a[1]-y)-Math.hypot(b[0]-x,b[1]-y))[0]
 if(h)return [h[3],()=>{if(h[2][0]=='@'){let p=h[2].slice(1);if(p=='C121'){currentSet('Punzones de limpieza',rows.filter(r=>r[6]==121));return}jump(p=='M67'?14:zone,p);return}
 let r=resolve(h[2]);if(r)piece(r,h)}]
 if(page=='M76'){let p=y/H<.4?'C140':x/W<.32?'C94':'C186';return [getk(p),()=>jump(5,p)]}
 if(page=='M78')return ['Ampliar estribo',()=>jump(7,'C105')]
 if(page=='M82')return ['Portatoberas y punzones',()=>jump(12,'C119')]
 if(page=='M80')return ['Empujadores de cierre',()=>jump(9,'C111')]
 if(page=='M81')return ['Guía de salida',()=>jump(zone,'C159')]
 if(page=='M74')return ['Exploración',()=>jump(3,'C143')]
 if(page=='M73')return ['Bloque de separación',()=>jump(zone,zone==2?'C68':'C66')]
 if(page=='M70'||page=='M71')return ['Clasificación',()=>jump(zone,'C157')]
 return null
}
function enlarge(x,y,k){let q=Math.min(45,Math.max(.12,Math.min(base/2,1),Z*k))/Z;X=x-(x-X)*q;Y=y-(y-Y)*q;Z*=q;apply(false);clearLabels();$('reset').hidden=false}
function title(){
 guia.context()
 $('name').textContent=zone==0&&page=='M66'?'Encapsuladora Bosch GKF 2600':zone==14&&page=='M67'?manual[67]:getk(page)
 $('source').textContent=(zone>0&&zone<=12?'P'+String(zone).padStart(2,'0')+'   /   ':'')+(page[0]=='T'?'Catálogo · PDF '+page.slice(1):page[0]=='C'?'Catálogo · PDF '+page.slice(1)+' · lámina '+(+page.slice(1)-2):'Manual · PDF '+page.slice(1))+'   /   745632'
 $('trail').textContent=zone>0&&zone<=12?'←  Torreta':zone||page!='M66'?'←  Máquina':''
 $('prev').hidden=!stack.length;$('prev').innerHTML=back+'Volver'
 $('list').textContent=zone==0?'Láminas':'Desglose'
 const k=books[zone].indexOf(page)
 $('next').innerHTML=(page=='M66'&&zone==0?'Abrir máquina':mapStations()?'Ver segmentos':k<0||k==books[zone].length-1?'Volver al conjunto':books[zone][k+1][0]=='M'&&k==0?'Funcionamiento':'Siguiente')+arrow
 $('hint').textContent=page[0]=='T'&&page!='T2'?'Toca una fila de la lista Bosch':page=='M66'?'Toca una parte de la máquina para abrirla':mapStations()?'Toca un número o su estación':zone==4||zone==6||zone==8?'Posición sin dosificador en la configuración de fábrica':points[page]?'Toca una pieza o amplía el dibujo':'Rueda o pellizco para ampliar · Arrastra para mover'
}
async function jump(z,p=books[z][0],push=true,keep=false){
 const id=++seq,home=page=='M66'&&p=='M67'&&loaded&&!solid
 if(push&&(zone!=z||page!=p||solid))stack.push([zone,page,solid])
 if(!keep)closePanel(false)
 if(solid)leaveCAD()
 clearLabels();full=false;detailMode=false;selected=null;$('pick').hidden=true;loaded=false
 zone=z;page=p;$('three').hidden=z==20||p[0]=='T';$('loading').textContent='Abriendo el plano…';title();$('tip').hidden=true;$('reset').hidden=true
 let img=new Image();img.draggable=false;let isManual=!p.startsWith('C')
 img.src=asset('recursos/'+p+(isManual?'.svg':'.webp'))
 const wait=setTimeout(()=>{if(id==seq)$('loading').hidden=false},300)
 if(home){
 let a=plate.firstElementChild
 if(a){for(let side of [-1,1]){let q=a.cloneNode();q.className='leaf';plate.append(q);q.style.clipPath=side<0?'inset(0 50% 0 0)':'inset(0 0 0 50%)';q.animate([{transform:'none'},{transform:'translateX('+side*43+'%)',opacity:0}],{duration:510,fill:'forwards',easing:'ease-in-out'})}a.style.visibility='hidden'}
 await new Promise(r=>setTimeout(r,460))
 }
 try{await img.decode()}catch{if(id==seq){$('loading').textContent='No se pudo cargar '+p;$('loading').hidden=false}return}finally{clearTimeout(wait)}
 if(id!==seq)return
 $('loading').hidden=true;plate.replaceChildren(img);loaded=true;W=p[0]=='T'?595:isManual?500:430;H=W*img.naturalHeight/img.naturalWidth
 layer.style.width=W+'px';layer.style.height=H+'px';frame(null,false)
 plate.animate([{opacity:0,transform:'scale(.96)'},{opacity:1,transform:'none'}],{duration:320,easing:'ease-out'})
 if(!isManual)setTimeout(()=>{if(id==seq&&Z*W>3200)hires()},370)
}
function enter(i){if(i==19){jump(19,'M69');return}jump(i,[4,6,8].includes(i)?(i==4?'M15':'M16'):books[i][0])}
function previous(){if(document.body.classList.contains('open')){closePanel();return}if(solid){leaveCAD();return}let r=stack.pop();if(!r){jump(0,'M66',false);return}jump(r[0],r[1],false).then(()=>{if(r[2])showCAD()})}
$('trail').onclick=()=>enter(zone>0&&zone<=12?14:0)
$('brand').onclick=()=>{stack=[];jump(0,'M66',false)}
$('prev').onclick=previous
$('next').onclick=()=>{if(solid){cad.reset();$('next').textContent='Restablecer';return}if(zone==0&&page=='M66'){enter(14);return}let k=books[zone].indexOf(page);if(k<0||k==books[zone].length-1){enter(zone>0&&zone<=12?14:0);return}jump(zone,books[zone][k+1])}
const fingers=new Map();let drag=null,dist=0
function position(e){let r=stage.getBoundingClientRect();return [e.clientX-r.x,e.clientY-r.y]}
function within(e){return !solid&&loaded&&!e.target.closest('button,input,#controls')}
function tip(text,e){$('tip').hidden=!text;if(!text)return;$('tip').textContent=text;$('tip').style.left=Math.max(8,Math.min(innerWidth-$('tip').offsetWidth-12,e.clientX+14))+'px';$('tip').style.top=Math.min(innerHeight-64,e.clientY+15)+'px'}
stage.onpointerdown=e=>{if(!within(e))return;stage.setPointerCapture(e.pointerId);let a=position(e);fingers.set(e.pointerId,a);drag=[...a,X,Y,false];dist=0}
stage.onpointermove=e=>{
 if(!within(e))return
 let [x,y]=position(e)
 if(fingers.has(e.pointerId)&&drag){fingers.set(e.pointerId,[x,y]);tip('',e)
 if(fingers.size>=2){let [[a,b],[c,d]]=[...fingers.values()],len=Math.hypot(a-c,b-d);if(dist)enlarge((a+c)/2,(b+d)/2,len/dist);dist=len;drag[4]=true;return}
 if(Math.hypot(x-drag[0],y-drag[1])>4){drag[4]=true;X=drag[2]+x-drag[0];Y=drag[3]+y-drag[1];apply(false);clearLabels();$('reset').hidden=false;$('reset').textContent='Ajustar vista'}return}
 let h=hit((x-X)/Z,(y-Y)/Z);tip(h?h[0]:'',e);stage.style.cursor=h?'pointer':'zoom-in'
}
stage.onpointercancel=()=>{drag=null;fingers.clear()}
stage.onpointerleave=e=>tip('',e)
stage.onpointerup=e=>{if(!fingers.has(e.pointerId))return;fingers.delete(e.pointerId);let a=drag;drag=null;tip('',e);if(!a||a[4]||fingers.size||!within(e))return
 let [x,y]=position(e),h=hit((x-X)/Z,(y-Y)/Z)
 if(h)h[1]();else enlarge(x,y,1.8)}
stage.onwheel=e=>{if(!within(e))return;e.preventDefault();enlarge(...position(e),Math.exp(-e.deltaY*.0016))}
document.onkeydown=e=>{if(guia.on()){guia.key(e);return}if(e.key=='Escape'){if(compareMode)endCompare();else if(!solid&&!stack.length&&!document.body.classList.contains('open'))$('guidedBack').click();else previous();return}if(e.target.tagName=='INPUT')return
 if(e.key=='ArrowLeft')previous();if(e.key=='ArrowRight')$('next').click()
 if(e.key=='/'){e.preventDefault();catalog('all')}
 if(e.key=='0'&&!solid)origin()}
let oldW=0
new ResizeObserver(()=>{if(solid)cad?.resize();else frame(selected,false);oldW=stage.clientWidth}).observe(stage)
let lastPanel=null
function closePanel(reset=true){
 document.body.classList.remove('open');activeTab='';lastPanel=null
 if(reset&&!solid&&selected)origin()
 if(solid)cad?.clear()
}
$('close').onclick=()=>closePanel()
function openPanel(t,tab,ret){
 if(typeof compareMode!='undefined'&&compareMode)endCompare()
 document.body.classList.add('open');activeTab=tab||'';$('headTitle').textContent=t;$('return').hidden=!ret;$('return').innerHTML=back;$('return').onclick=ret||null
 $('tabs').replaceChildren();body.replaceChildren();body.scrollTop=0
 if(tab)for(let [s,n] of [['all','Catálogo'],['reg','Equipo'],['code','Con código'],['class','Por sistema']])button($('tabs'),n,()=>catalog(s,filter),tab==s?'active':'')
 $('tabs').hidden=!tab
}
function item(par,n,t,fn){return button(par,'<span><strong>'+esc(n)+'</strong>'+(t?'<small>'+esc(t)+'</small>':'')+'</span>'+chev,fn,'item')}
function section(t,html=''){let e=node('section',body);if(t)node('small',e,'',esc(t));if(html)node('div',e,'',html);return e}
function sheets(){
 openPanel('Desglose')
 let area=section(titles[zone])
 for(let p of books[zone])item(area,getk(p),(p[0]=='C'?'Catálogo ':'Manual ')+p.slice(1)+(p==page?' · abierta':''),()=>jump(zone,p))
 if(zone==0){for(let i of [15,16,17,18,19,20,13])item(area,titles[i],'Abrir conjunto',()=>enter(i))}
 if(zone==14||zone==0){let stations=section('Torreta');for(let i=1;i<=12;i++)item(stations,String(i).padStart(2,'0')+'   '+titles[i],'',()=>enter(i))}
 let all=section('Catálogo Bosch · 78 láminas');item(all,'Clasificación de repuestos','Catálogo · PDF 2',()=>jump(0,'T2'))
 for(let p of Object.keys(byPage).sort((a,b)=>a.slice(1)-b.slice(1)))item(all,getk(p),p+' · '+byPage[p].id,()=>jump(Math.max(0,toSheet(p)),p))
}
$('list').onclick=sheets
const ordered=rows.slice().sort((a,b)=>a[3].localeCompare(b[3],'es')),localSorted=local.slice().sort((a,b)=>a.d.localeCompare(b.d,'es'))
const classByRef=k=>clas.filter(a=>a.reference.includes(k))
function rowName(a){return a[3]+' · '+a[2]}
function currentSet(name,set,ret=sheets){
 openPanel(name,'',ret);let area=section('Según catálogo Bosch');set.forEach(r=>item(area,r[3],r[2]+' · '+r[5],()=>piece(r,null,()=>currentSet(name,set,ret))))
}
function pagesOf(r){let g=groupOf(r),a=byCode[r[2]];return [...new Set([...(a?.plans||[]),...g.plans])].map(i=>'C'+i)}
function lookup(r){let p=pagesOf(r),g=classByRef(r[2]);return norm([...r.slice(0,8),ab(r),...p,groupOf(r).name,...(codes[r[2]]||[]).flat(),...g.map(k=>k.name+' '+k.system+' '+k.criticality)].join(' '))}
const terms=new Map(ordered.map(r=>[r,lookup(r)]))
function catalog(which='all',initial=''){
 filter=initial;scope=which;openPanel('Índice de piezas',which)
 let q=node('input',body);q.type='search';q.placeholder='Nombre, sistema, OEM o código';q.value=filter
 let desc=node('p',body,'note');let hits=node('div',body)
 function find(){
  filter=q.value;let words=filter.toLowerCase().split(/\s+/).map(norm).filter(Boolean);let match=s=>words.every(w=>s.includes(w));hits.replaceChildren()
  let backTo=()=>catalog(which,filter)
  if(which=='reg'){
   let arr=localSorted.filter(a=>match(norm([a.cod,a.d,a.s,a.ub].join(' '))))
   desc.textContent=arr.length+' registros · ficha 17333005 · corte 08/10/2026'
   for(let a of arr)item(hits,a.d,a.cod+' · '+(a.s||'Sin sistema asignado')+' · Saldo '+(a.e??'s/d')+(a.ub?' · '+a.ub:''),()=>showLocal(a,backTo));return
  }
  if(which=='class'){
   let arr=clas.filter(a=>match(norm(Object.values(a).join(' ')))).sort((a,b)=>a.system.localeCompare(b.system,'es'));desc.textContent=arr.length+' fichas de Equipos y Repuestos'
   let system='';for(let a of arr){if(a.system!=system)node('h3',hits,'',esc(system=a.system));item(hits,a.name,'Criticidad '+a.criticality.toLowerCase()+' · '+a.reference,()=>classDetail(a,backTo))}return
  }
  let related=(r)=>books[zone].some(p=>groupOf(r).plans.includes(+p.slice(1))&&p[0]=='C')||zone==12&&r[6]==121
  let res=ordered.filter(r=>match(terms.get(r))&&(which!='code'||r[7]))
  if(!filter&&which=='all'&&zone&&zone!=19){
   let current=res.filter(r=>related(r)),g=byPage[page]
   current.sort((a,b)=>Number(b[0]==g?.key)-Number(a[0]==g?.key))
   if(current.length){node('h3',hits,'',esc(titles[zone]));for(let r of current)item(hits,r[3],r[2]+(r[7]?' · '+r[7]:'')+' · PDF '+r[6],()=>piece(r,null,backTo));node('h3',hits,'','Catálogo completo')}
  }
  desc.textContent=new Set(res.map(r=>r[2])).size+' referencias · '+res.filter(r=>!data.leyendas[r[2]]).length+' filas OEM · '+res.filter(r=>data.leyendas[r[2]]).length+' llamadas de plano'
  if(filter&&which=='all'){
   let extra=localSorted.filter(a=>match(norm([a.cod,a.d,a.s,a.ub].join(' ')))&&!res.some(r=>r[7].split(', ').includes(a.cod)))
   if(extra.length){node('h3',hits,'','Registro del equipo');for(let a of extra)item(hits,a.d,a.cod+' · Saldo '+(a.e??'s/d')+' al 08/10/2026',()=>showLocal(a,backTo))}
   let reg=clas.filter(a=>match(norm(Object.values(a).join(' ')))&&!res.some(r=>a.reference.includes(r[2])))
   if(reg.length){node('h3',hits,'','Clasificación de planta');for(let a of reg)item(hits,a.name,a.system,()=>classDetail(a,backTo))}
   if(reg.length||extra.length){if(!res.length)return;node('h3',hits,'','Referencias Bosch')}
  }
  if(!res.length&&filter)node('p',hits,'note','Sin coincidencias OEM. Prueba también en Equipo para consultar los códigos de la ficha local.')
  let cursor=0
  function batch(){for(let r of res.slice(cursor,cursor+70))item(hits,r[3],r[2]+(r[7]?' · '+r[7]:'')+' · C'+r[6]+(r[9]?' · '+(r[9]=='A'?'Desgaste':'Recambio'):''),()=>piece(r,null,backTo));cursor+=70;if(cursor<res.length){let more=button(hits,'Cargar más piezas',()=>{more.remove();batch()})}}
  batch()
 }
 q.oninput=find;find();if(innerWidth>760)q.focus()
}
$('index').onclick=()=>catalog()
function dl(items){return '<dl>'+items.filter(a=>a[1]!==undefined&&a[1]!==null&&a[1]!=='').map(([k,v])=>'<dt>'+esc(k)+'</dt><dd>'+esc(v)+'</dd>').join('')+'</dl>'}
function date(s){return s?.split('-').reverse().join('/')}
function localInfo(a){
 section('Ficha del equipo · 17333005','<p>'+esc(a.d)+'</p>'+dl([['Código',a.cod],['Sistema',a.s||'Sin asignar'],['Cantidad del plan',a.q],['Existencia al corte',a.e??'Sin dato'],['Ubicación',a.ub||'Sin ubicación'],['Última ejecución',date(a.xls.ej)],['Frecuencia',a.xls.f],['Próxima prevista',date(a.xls.px)],['Estado al corte',a.xls.st]])+'<p class="note">Plan de mantenimiento · 08/10/2026. Confirmar el saldo actual en almacén.</p>')
}
function showLocal(a,ret){openPanel(a.cod,'',ret);localInfo(a);let rs=ordered.filter(r=>r[7].split(', ').includes(a.cod));if(rs.length){let area=section('Coincidencias OEM');for(let r of rs)item(area,r[3],r[2]+' · C'+r[6],()=>piece(r,null,()=>showLocal(a,ret)))}else section('Relación OEM','Sin referencia cruzada comprobada.')}
function classDetail(a,ret){
 openPanel('Equipos y Repuestos','',ret)
 section(a.system,'<h2>'+esc(a.name)+'</h2><p>'+esc(a.function)+'</p>'+dl([['Criticidad',a.criticality],['Referencia',a.reference]]))
 let rs=ordered.filter(r=>a.reference.includes(r[2]));let box=section('Coincidencias literales')
 for(let r of rs)item(box,r[3],r[2]+' · C'+r[6],()=>piece(r,null,()=>classDetail(a,ret)))
 if(!rs.length)node('p',box,'note','No hay correspondencia literal con la lista OEM extraída.')
}
function focusArea(a){
 selected=[a[0],a[1],a[4],a[5]];detailMode=true;clearLabels();let q=$('pick');q.hidden=false
 Object.assign(q.style,{left:(a[0]-a[4]/2)+'px',top:(a[1]-a[5]/2)+'px',width:a[4]+'px',height:a[5]+'px'})
 frame(selected);q.style.borderWidth='1px'
}
async function piece(r,spot=null,ret=null,from3=false,table=false){
 if(!r)return
 const [sec,parent,k,name,dim,qty,pg,code]=r,g=groups[sec],relevant=pagesOf(r)
 let dest=relevant.includes(page)?page:relevant[0]
 if(pg==121)dest='C119'
 if(spot&&spot[2]&&k.endsWith(spot[2])&&points[page]?.includes(spot))dest=page
 if((table||!dest)&&r[8]!=null&&!from3){
 const target='T'+pg
 if(page!=target||solid)await jump(dest?Math.max(0,toSheet(dest)):0,target,true,true)
 table=true
 focusArea([297,r[8]+8,null,null,487,20])
 }
 if(!table&&!from3&&dest&&(page!=dest||solid))await jump(Math.max(0,toSheet(dest)),dest,true,true)
 let a=spot||points[page]?.find(h=>k.endsWith(h[2]))
 if(!table&&!from3&&a)focusArea(a);else if(!table&&!from3&&selected)origin()
 openPanel('Identificación','',ret||(()=>catalog()))
 let all=classByRef(k),cls=all[0],partZone=dest?toSheet(dest):null
 if(pg==121)partZone=12
 let nz=data.solidos[k]
 if(nz!=null&&[10,11].includes(nz)&&[10,11].includes(zone))nz=zone
 section(k,'<h2>'+esc(name)+'</h2>'+dl([['Grupo',g.name],['OEM del grupo',parent],['Cantidad OEM',qty.replace(/ST$/,' ud.')],['Especificación',dim],['Clase Bosch',ab(r)||'Sin letra en la fuente'],['Fuente','Catálogo PDF '+pg],['Sección',sec],['Sistema de planta',cls?.system],['Criticidad local',cls?.criticality]])+(cls?'<p>'+esc(cls.function)+'</p>':''))
 const hasLocal=(codes[k]||[]).flatMap(([id])=>local.filter(a=>a.cod==id))
 if(code)node('p',body,'line',esc(code+' · '+(hasLocal.length?'Saldo al 08/10/2026 · '+(hasLocal[0].e??'Sin dato')+(hasLocal[0].ub?' · '+hasLocal[0].ub:''):'Saldo sin confirmar')))
 if(r[8]!=null&&(!table||dest))item(body,table?'Volver al despiece':'Ver fila original Bosch',table?'Catálogo PDF '+dest.slice(1):'Catálogo PDF '+pg,()=>piece(r,null,ret,false,!table))
 if(!cls)node('p',body,'note','Sin coincidencia de referencia en la clasificación por sistema.')
 let link=checks.findIndex(v=>v[5]==k)
 if(link<0&&partZone!=null)link=priorityFor(partZone)
 if(link>=0)item(body,'Qué revisar en esta zona',checks[link][1],()=>inspect(link,()=>piece(r,spot,ret,from3)))
 if(k=='8-108-100-311')node('p',body,'line','Referencias diferentes. La lista C112 indica 8-108-100-311. El dibujo C113 llama 8-108-139-351 en la zona de los casquillos. Confirmar la variante antes de pedir. No se ha establecido equivalencia.')
 if(k=='8-104-236-530')node('p',body,'note','La tabla de C159 distingue formatos. La lista C158 indica la referencia para el tamaño 0. Confirmar el formato en uso.')
 if(data.leyendas[k])node('p',body,'line','Llamada original · '+data.leyendas[k]+'. Identificación leída en C105. No se enumera por separado en la lista C104. Verificar aplicabilidad antes de pedir.')
 if(k=='8-104-308-177'||k=='8-104-307-336')node('p',body,'note','Discrepancia de rotulado. Dos llamadas en alemán de C105 mencionan Station 6. M67 y C104 asignan el rechazo a la posición 7. Se conserva la asignación de la máquina.')
 if(nz!=null)item(body,'Aislar pieza en 3D','Reconstrucción visual · sin escala',async()=>{if(!solid||zone!=nz){await jump(nz,dest||books[nz][0]);await showCAD()}else closePanel();if(solid){cad.isolate(k);$('next').textContent='Montar';$('name').textContent=name}})
 let matching=codes[k]||[]
 for(let [id,d] of matching){
  section('Identificación interna','<h2>'+esc(id)+'</h2><p>'+esc(d)+'</p>')
  let l=local.filter(x=>x.cod==id);l.forEach(localInfo)
  if(!l.length)node('p',body,'note','Maestro RE356R del 05/10/2026. El código figura en almacén, sin saldo en la ficha del equipo. No equivale a cero unidades.')
 }
 if(!matching.length)node('p',body,'note','Sin código interno comprobado para esta referencia.')
 if(pg==121)node('p',body,'line','La ficha lo llama pin de expulsión. Bosch lo clasifica como punzón de limpieza en el portatoberas 8-104-237-408.')
 if(k=='8-104-308-177')node('p',body,'line','El código cubre el estribo como una pieza. No se identifica qué botadores se doblaron el 3 de diciembre.')
 if(!table&&dest&&byPage[dest]&&!a&&!from3)node('p',body,'note','Se muestra el conjunto. Ubicación individual pendiente de cotejo.')
 let refs=section('Documentación');for(let p of relevant)item(refs,getk(p),'Despiece · PDF '+p.slice(1),()=>jump(Math.max(0,toSheet(p)),p))
 if(r[9])item(refs,'Clases A y B','Catálogo · PDF 2',()=>jump(0,'T2'))
 let list=rows.filter(v=>v[1]==k)
 if(list.length)item(refs,'Abrir subconjunto',list.length+' renglones',()=>currentSet(name,list,()=>piece(r,null,ret)))
 if(cls)item(refs,'Ficha de repuesto',cls.system,()=>classDetail(cls,()=>piece(r,null,ret)))
 if(!from3&&partZone!=null&&partZone>=0&&partZone<=14&&partZone!=0&&nz==null)item(refs,'Ver conjunto en 3D','Geometría estimada',async()=>{if(zone!=partZone||page[0]=='T')await jump(partZone,dest);await showCAD();cad?.highlight(k)})
}
function priorityFor(z){return checks.findIndex(c=>c[0]==({2:1,11:10,14:13,19:17,20:17}[z]||z))}
function hist(par,h){
 let item=node('details',par);node('summary',item,'',esc(date(h[0])+' · '+h[1]));node('p',item,'',esc(h[2]))
}
function inspect(i,ret=agenda){
 const [z,t,report,review,ids,ref]=checks[i]
 const focusPage=books[z][0]
 if(zone!==z||page!==focusPage||solid)jump(z,focusPage,true,true)
 else if(selected)origin()
 openPanel('Inspección','',ret)
 section(i<7?'Prioridad '+(i+1):'Revisión adicional','<h2>'+t+'</h2><small>Hecho documentado</small><p>'+report+'</p><small>Qué revisar</small><p>'+review+'</p>')
 let reg=data.zonas[[3,5,2,4,0,1,6,5,7][i]]
 node('p',body,'note',esc('Ficha 17333005 · '+reg[0]+' · '+reg[1]+' al '+date(reg[2])+'. El estado corresponde a la zona completa.'))
 if(i==0)node('p',body,'line','El registro agrupó el reporte de botadores del 03/12 en alimentación. Aquí se vincula también a rechazo por su descripción. No se ha identificado el pin afectado.')
 let box=section('Ubicación')
 item(box,'Abrir '+titles[z],books[z][0],()=>jump(z,books[z][0]))
 if(z==10)item(box,'Segunda línea','P11',()=>enter(11))
 if(ref)item(box,rec(ref)[3],ref,()=>piece(rec(ref),null,()=>inspect(i,ret)))
 let log=section('Reportes de la zona');for(let h of events.filter(h=>ids.split(' ').includes(h[1].slice(-4))).reverse())hist(log,h)
 node('p',body,'note','La asociación es por zona. El reporte por sí solo no confirma el OEM afectado ni una causa definitiva.')
}
function agenda(){
 openPanel('Inspección')
 let j=priorityFor(zone)
 if(j>=0)item(body,'Revisar esta zona',checks[j][1],()=>inspect(j))
 let group=section('Orden sugerido de inspección','<p class="note">Registrar evidencia y aplicar el aislamiento de energías de planta antes de intervenir. Mantener protecciones y sensores operativos.</p>')
 checks.forEach((a,i)=>item(group,(i<7?'0'+(i+1)+'　':'')+a[1],a[4].split(' ').length+' reportes vinculados',()=>inspect(i)))
 item(body,'Estado según el registro','2 zonas atendidas · 6 por revisar',()=>{
 openPanel('Equipo 17333005','',agenda)
 let el=section('Equipos y Repuestos','<p>Las ocho zonas conservan el estado y la fecha de la ficha de planta. La descarga y la limpieza comparten una zona.</p>')
 data.zonas.forEach(([name,status,d],n)=>item(el,name,status+' · '+date(d),()=>inspect([4,5,2,0,3,1,6,8][n])))
 })
 item(body,'Historial de la máquina','57 reportes de turno',()=>{openPanel('Historial','',agenda);for(let h of events.slice().reverse())hist(body,h)})
 item(body,'Fuentes y alcance','Serie 745632',()=>{openPanel('Fuentes','',agenda);section('Bosch · Manual y catálogo','<p>El dibujo inicial y los cortes proceden del manual. Las láminas provienen del catálogo de junio de 2018. Las páginas cuentan desde la portada. Los formatos se muestran como referencias documentales.</p><p>Las vistas 3D son aproximaciones sin escala. No representan todas las fijaciones, perfiles, tolerancias o movimientos reales. No usar para fabricación ni reglaje.</p>');section('Equipos y Repuestos','<p>Equipo 17333005 · equipos.js, ficha gkf2600 de machines-data.js, maestro RE356R y mtto-data.js. Los saldos del plan son históricos. La prioridad de revisión es una propuesta, no una orden de trabajo ni una confirmación de avería.</p>');for(let i of [15,16,17])item(body,manual[i],'Manual PDF '+i,()=>jump(0,'M'+i))})
}
$('plan').onclick=agenda
// Una posición es un lugar de la torreta. Un paso es una acción didáctica, sin escala temporal.
const scriptES=[
['mapa',1,67,'La ruta de la primera línea','Vacía y cerrada','Seguiremos la cápsula marcada en ámbar. Entrará por la primera línea. La torreta avanza por pasos y se detiene para que trabaje cada estación.','Los números del plano son posiciones. Toca uno para ir directamente a esa parte del ciclo.','La pieza que sujeta las cápsulas se llama segmento. Tiene dos partes. Una lleva las tapas y la otra lleva los cuerpos. Observa los números impresos en la torreta. El recorrido se lee en sentido horario. Vamos a seguir una cápsula de la primera línea.'],
['tolva',1,70,'Del depósito al almacén','Vacía y cerrada','Las cápsulas llegan cerradas al depósito. Con la compuerta abierta pasan hacia el almacén, también llamado magazine. Su movimiento vertical ayuda a que entren en las guías.','En la guía la tapa puede quedar arriba o abajo. Aún no se ha orientado la cápsula.','Identifica el depósito de cápsulas vacías y la abertura hacia el almacén. El movimiento vertical del almacén favorece que las cápsulas entren en sus canales. Nuestra cápsula ha quedado con la tapa hacia abajo. El clasificador tendrá que invertirla antes de pasarla al segmento.'],
['bloqueo',1,70,'Una cápsula por guía','Liberada del almacén','Al bajar el almacén, el bloqueo libera una cápsula por guía. La corredera de clasificación está retirada para que la cápsula caiga dentro del bloque.','El resto de la columna queda retenido. Compara el movimiento del bloqueo con el de la cápsula marcada.','Ahora mira el bloqueo. En el descenso del almacén se libera una cápsula de cada guía hacia el bloque clasificador. La corredera está atrás y deja libre el punto de caída. La cápsula inmediatamente superior queda retenida para el ciclo siguiente.'],
['orienta',1,71,'Por qué gira la cápsula','En orientación','La ranura es más ancha que el cuerpo y más estrecha que la tapa. Al avanzar la corredera, el cuerpo puede pasar. La tapa queda retenida y la cápsula gira.','En ambos casos el cuerpo queda delante, aunque la cápsula haya llegado invertida.','Observa los dos casos del manual. En el de arriba la tapa está hacia arriba. En el de abajo, nuestra cápsula llega invertida. La corredera empuja y el estrechamiento deja pasar al cuerpo, que tiene el diámetro menor. La tapa queda retenida. En ambos casos, el cuerpo termina por delante.'],
['asiento',1,71,'Entrada en el segmento','Cuerpo hacia abajo','La corredera lleva la cápsula bajo la guía. La guía la dirige al orificio de formato. Los dos segmentos están alineados para recibirla.','La tapa queda arriba y el cuerpo abajo. Orientar la cápsula y abrirla son dos acciones distintas.','La cápsula avanza hasta la guía. El cuerpo entra primero en el orificio del segmento, con la tapa arriba. Aunque está bien orientada, todavía está cerrada. La separación se produce con otro mecanismo, justo debajo.'],
['vacio',1,73,'Cómo se abre','Tapa y cuerpo separados','La zapata aplica vacío desde abajo. El cuerpo desciende con ayuda del pasador de separación. El segmento superior retiene la tapa.','Al terminar hay dos alojamientos ocupados. La abertura del cuerpo queda hacia arriba para recibir la dosis.','Fíjate en la unión entre la tapa y el cuerpo. El vacío de la zapata actúa por debajo y el pasador acompaña la separación. El cuerpo desciende y la tapa se queda en el segmento superior. Ahora es posible apartar la tapa sin moverla junto con el cuerpo.'],
['fallo',1,73,'La cápsula sigue entera','Sin separar','En este caso el cuerpo no desciende a su alojamiento. Al separarse los segmentos, la cápsula entera queda retenida en el superior.','Un filtro obstruido o una pérdida de vacío son puntos de revisión. La imagen por sí sola no establece la causa.','En este segundo recorrido, observa la cápsula cuando acaba la fase de vacío. Las dos mitades siguen unidas. Al desplazarse los segmentos, la cápsula completa permanece en el superior. El alojamiento inferior queda vacío. No conocemos la causa de este ejemplo.'],
['linea',2,67,'Entra la segunda línea','Avanza la primera línea','En la posición 2 se alimenta otra fila del segmento. En ella se repiten orientación y separación. La cápsula que seguimos entró en la posición 1.','Observa las dos filas. La cápsula de la primera línea no vuelve a pasar por la alimentación.','El mismo segmento llega a la segunda posición. Allí se alimenta otra fila. La cápsula seguida ya entró por la primera línea. La segunda línea trabaja con sus propias cápsulas. Observa que la marca se mantiene en la misma fila durante el avance.'],
['sonda',3,74,'¿Hay tapa en el orificio?','Tapa presente','Los pasadores de exploración comprueban la presencia de la tapa en cada alojamiento. El control recibe la posición detectada.','Una tapa presente no demuestra que el cuerpo se haya separado. A la derecha se muestra un alojamiento vacío.','El pasador encuentra la tapa en la primera posición del ejemplo. A su lado hay un orificio sin tapa. La exploración comunica esas posiciones al control. Esta comprobación no mide el peso de la dosis ni demuestra por sí sola que la cápsula se haya abierto.'],
['libre4',4,15,'Queda libre el acceso al cuerpo','En tránsito','La tapa y el cuerpo siguen en partes distintas del segmento. Al quedar fuera del eje de llenado, la tapa deja libre la boca del cuerpo.','En la configuración de fábrica no hay dosificador en la posición 4. El desplazamiento se muestra sin fijar el ángulo exacto de la leva.','Antes de dosificar, los dos alojamientos quedan desplazados. Así queda libre el acceso al cuerpo. Mira la boca abierta. En la configuración de Farmacápsulas, la posición cuatro no tiene estación de llenado de pellets ni de pastillas.'],
['sin4',4,15,'Un alojamiento queda vacío','Entera en el segmento superior','El segmento superior retiene la cápsula sin abrir. Cuando los alojamientos quedan desplazados se ve el orificio inferior vacío.','La posición 4 está libre en el equipo documentado.','El desplazamiento permite ver qué ha sucedido. La cápsula cerrada está en el segmento superior, mientras el alojamiento inferior está vacío. Seguiremos la cápsula entera hasta que el estribo la retire.'],
['polvo',5,76,'El polvo llega al disco','Cuerpo abierto','El tornillo transporta polvo desde el depósito hasta el disco dosificador. El sensor vigila el nivel de producto que hay en el anillo.','El sensor comprueba el nivel del anillo. La dosis se forma dentro de los taladros del disco.','Ahora seguimos el polvo que va a entrar en la cápsula. El tornillo alimentador lleva el producto al disco dosificador. El sensor controla el nivel en el anillo. El polvo entra en los taladros. Todavía no cae al cuerpo porque las correderas cierran el fondo.'],
['comprime',5,76,'Cinco compresiones','Dosis en preparación','Sigue un mismo taladro del disco. Pasa por cinco puntos de compresión. En cada punto una corredera sostiene el polvo mientras el pistón baja y se retira.','Los cinco puntos se muestran en línea para facilitar su lectura. La profundidad de cada pistón se ajusta por separado.','Hemos desplegado el recorrido del disco en línea, como en el dibujo del manual. Observa la misma porción de polvo al pasar por los cinco puntos. En cada uno, la corredera mantiene cerrado el fondo. El pistón comprime y se retira. La profundidad se ajusta por separado. El resultado es una dosis compactada.'],
['traspaso',5,76,'La dosis entra en el cuerpo','Cuerpo lleno','El separador aparta el polvo suelto. En el punto de traspaso se abre la corredera. El pistón empuja la dosis compactada dentro del cuerpo.','Al continuar el ciclo vuelve a cerrarse la corredera. La aspiración bajo el traspaso recoge residuos.','En el punto de traspaso cambia lo que sucede bajo el disco. El separador impide la entrada de polvo suelto. La corredera se abre y el pistón introduce la dosis compactada en el cuerpo. Cuando termina el traspaso se retira el pistón, se cierra la corredera y la aspiración recoge los restos.'],
['sin5',5,76,'No hay cuerpo para llenar','Sin dosis en la cápsula','La cápsula entera viaja por arriba, fuera del punto de traspaso. No tiene una boca abierta para recibir producto.','Se muestra el destino de la cápsula. El manual no especifica aquí la respuesta del dosificador ante este hueco.','En la posición cinco, la cápsula sin separar está fuera del traspaso. El orificio del segmento inferior está vacío. No hay un cuerpo abierto que pueda recibir la dosis. No se presupone qué hace el control con el producto en este caso.'],
['libre6',6,16,'Camino al rechazo','Cuerpo lleno y tapa aparte','La torreta avanza un paso. El cuerpo conserva la dosis y la tapa sigue en el alojamiento superior. En esta posición no se añade otro producto.','En la posición 7 el estribo actuará bajo la tapa. Fíjate en que el cuerpo lleno queda fuera de su eje.','En la posición seis no hay dosificador instalado según la ficha de fábrica. El cuerpo lleno y su tapa siguen separados. Observa que cada uno ocupa una trayectoria distinta. El cuerpo lleno no queda en el camino de los botadores de rechazo.'],
['sin6',6,16,'Camino al rechazo','Sin separar','No hay un segundo dosificador en esta posición. La cápsula sigue entera en el segmento superior.','Su extremo inferior sobresale más que una tapa sola. Esa diferencia importa en la estación siguiente.','La posición seis está libre. Observa hasta dónde llega el extremo inferior de la cápsula intacta. Sobresale más que una tapa sola. Esta diferencia permite entender el rechazo mecánico que veremos ahora.'],
['rechazo',7,78,'Por qué la tapa se queda','La tapa permanece','El estribo sube por debajo del segmento superior. Con el ajuste correcto, el botador entra en el hueco de la tapa sin levantarla hasta la aspiración.','Se comparan dos alojamientos. A la derecha, una cápsula sin separar sobresale y el estribo la levanta.','Compara los dos alojamientos. A la izquierda está nuestra tapa, abierta por debajo. El botador entra en su hueco y la aspiración no la extrae. A la derecha, el botador encuentra el extremo de una cápsula entera. Al elevarla la pone al alcance de la aspiración.'],
['retira',7,78,'Expulsión de la cápsula entera','Rechazada en la posición 7','El botador encuentra el extremo de la cápsula intacta. El estribo la eleva hasta la corriente de aspiración, que la retira. A la izquierda la tapa correcta permanece.','El mismo mecanismo retira cápsulas mal colocadas o con doble tapa. El estribo completo es el repuesto 724002271.','Ahora sigue la cápsula marcada a la derecha. El botador encuentra un extremo cerrado y la empuja hacia arriba. La aspiración se la lleva. La tapa del ejemplo de la izquierda permanece en su alojamiento. El estribo también permite retirar cápsulas mal colocadas o con doble tapa.'],
['estribo',7,78,'El estribo y sus botadores','Rechazo completado','La pieza 8-104-308-177 reúne los botadores de rechazo. En planta corresponde al código 724002271. El reporte del 3 de diciembre de 2026 documenta botadores doblados y roce.','El reporte no identifica el botador afectado ni la causa. Los punzones de limpieza de la posición 12 son otras piezas.','En el despiece identifica la hilera de botadores sobre la base del estribo. El reporte de diciembre menciona deformación y roce después de subir. No identifica los botadores concretos ni la causa inicial. Para el seguimiento interesa comparar rectitud, altura y centrado con el procedimiento de planta.'],
['libre8',8,16,'Antes del cierre','Lista para cerrar','El cuerpo lleno y la tapa avanzan a la última posición libre antes del cierre. No se agregan pellets ni pastillas en esta configuración.','En el siguiente paso el segmento de la tapa volverá a quedar sobre el del cuerpo.','Llegamos a la posición ocho. El manual contempla variantes de llenado, pero la ficha del equipo no marca ningún llenador aquí. Mira dónde está la tapa con respecto al cuerpo lleno. Los dos tendrán que coincidir de nuevo.'],
['alinea',9,80,'Los dos orificios se alinean','Tapa sobre el cuerpo','Antes del cierre, el segmento superior vuelve a situarse encima del inferior. La tapa y el cuerpo lleno quedan sobre un mismo eje.','El contrasoporte queda sobre la tapa. Debajo del cuerpo está el pasador que realizará el cierre.','La parte superior del segmento se desplaza hasta quedar encima de la inferior. Observa el eje común. El contrasoporte está arriba, sobre la tapa. El pasador de cierre está abajo, alineado con el fondo del cuerpo lleno.'],
['cierra',9,80,'El cuerpo sube dentro de la tapa','Llena y cerrada','El pasador inferior eleva el cuerpo lleno y lo introduce en la tapa. El contrasoporte sujeta la tapa desde arriba. La presión del conjunto acciona el sensor.','El sensor de esta configuración detecta presencia durante el cierre. No comprueba el peso del contenido.','Sigue el pasador de abajo. El cuerpo, con la dosis dentro, sube y entra en la tapa. El contrasoporte evita que la tapa se levante con el cuerpo. La presión del conjunto acciona el sensor. A continuación el pasador se retira.'],
['falta',9,80,'Falta el cuerpo al cerrar','Posición no conforme','En este ejemplo falta el cuerpo cuando se intenta cerrar. El pasador no puede presionar el conjunto contra el sensor del contrasoporte. El control recibe la posición de la falta.','Es un caso didáctico. Se parte del faltante observado en el cierre sin atribuirle una causa ni un momento de pérdida.','Vamos a cambiar de condición en el cierre. Supongamos que al llegar aquí falta el cuerpo. El ejemplo no atribuye una causa a esa ausencia. Sin las dos partes, la cápsula no presiona el sensor del contrasoporte. El control recibe la posición del faltante. Sigue la tapa que ha quedado.'],
['sale',10,81,'Salida por la primera línea','Cápsula conforme','El pasador de expulsión sube por el segmento y empuja la cápsula llena y cerrada. La guía la dirige hacia la canaleta de salida.','Aquí termina el recorrido de la cápsula de la primera línea. A partir de ahora seguimos su alojamiento vacío.','En la posición diez, el pasador de la primera línea levanta la cápsula conforme. Cuando sale del orificio, la guía la conduce a la canaleta de salida. Aquí termina el viaje de nuestra cápsula. A partir de ahora seguiremos el orificio que dejó vacío.'],
['retiene',10,81,'La tapa no va a la canaleta','Retenida en el segmento','En la salida de conformes la posición marcada no se expulsa. La tapa permanece en su alojamiento y avanza con el segmento.','Una posición no conforme después del cierre ya pasó por la estación 7. Su destino es la limpieza de la 12.','La posición señalada no se expulsa hacia la canaleta de producto conforme. En este ejemplo la tapa sigue dentro del segmento. La estación siete ya quedó atrás. La siguiente oportunidad de retirarla está en la limpieza.'],
['linea2',11,81,'Salida por la segunda línea','Primer alojamiento vacío','La segunda línea expulsa sus propias cápsulas conformes. La de la primera línea ya salió en la posición 10. Ambas líneas descargan hacia la salida de producto conforme.','Observa la marca del alojamiento vacío. No es una segunda expulsión de la misma cápsula.','La segunda línea tiene su propia expulsión en la posición once. El ejemplo muestra otra cápsula. El orificio de la primera línea ya está vacío. Ninguna cápsula correctamente expulsada pasa dos veces por la canaleta.'],
['retenida',11,81,'La segunda línea descarga','La tapa continúa retenida','La otra fila descarga su cápsula conforme. El alojamiento de la primera fila conserva la tapa del cierre incompleto.','El rechazo queda separado de la salida de producto conforme.','En la posición once se expulsa una cápsula conforme de la segunda línea. Observa el otro orificio. La tapa que estamos siguiendo continúa dentro y avanza hacia la zona de limpieza.'],
['limpia',12,82,'Limpieza del alojamiento','Segmento vacío','La aspiración limpia los taladros de ambos segmentos. En esta máquina las toberas de limpieza reforzada entran en los orificios y soplan de forma intermitente.','Se retiran restos de producto y de cápsulas. Los punzones de esta estación son 8-104-237-405 y 8-104-237-406.','Al llegar a la posición doce, la aspiración limpia ambos segmentos. La configuración de fábrica incluye limpieza reforzada. Las toberas entran y reciben aire a presión de forma periódica. Los restos de producto y de cápsulas salen por aspiración. El alojamiento vacío puede volver al inicio.'],
['aspira',12,82,'La limpieza retira el resto','Retirada en la posición 12','La aspiración retira la tapa que había quedado en el segmento. Las toberas de limpieza reforzada ayudan a desalojar residuos con pulsos de aire.','El flujo de limpieza está separado de la canaleta de cápsulas conformes. El segmento vacío puede regresar a la entrada.','En la posición doce, la aspiración recoge la tapa que había quedado en el segmento. La limpieza reforzada aporta pulsos de aire por las toberas. La tapa no entra en la canaleta de conformes. Una vez libre el alojamiento, la torreta vuelve al inicio.']
]
const paths=[
'mapa tolva bloqueo orienta asiento vacio linea sonda libre4 polvo comprime traspaso libre6 rechazo estribo libre8 alinea cierra sale linea2 limpia',
'mapa tolva bloqueo orienta asiento fallo linea sonda sin4 sin5 sin6 retira estribo',
'mapa tolva bloqueo orienta asiento vacio linea sonda libre4 polvo comprime traspaso libre6 rechazo estribo libre8 falta retiene retenida aspira'
].map(s=>s.split(' ').map(id=>scriptES.find(r=>r[0]==id)))
scriptES.push(['asb',3,72,'Cuando se repite un faltante','Soplado del almacén','Si la exploración registra que falta una parte en el mismo orificio de segmentos sucesivos, el sistema ASB puede limpiar la pista correspondiente del almacén con aire a presión.','El aire despeja la guía y lleva las cápsulas al depósito de recogida. El rechazo de la posición 7 actúa sobre el segmento. La limpieza de la 12 retira los restos al final del ciclo.','Veamos una situación distinta. Si falta una parte de la cápsula en el mismo orificio de segmentos sucesivos, la eliminación automática de anomalías puede limpiar con aire la pista correspondiente del almacén. Las cápsulas expulsadas llegan al depósito de recogida. Esta acción ocurre en la alimentación. Es distinta del rechazo de la posición siete y de la limpieza de la doce.'])
const duraciones={"mapa": 18.08, "tolva": 18.33, "bloqueo": 16.9, "orienta": 20.24, "asiento": 15.27, "vacio": 18.0, "fallo": 18.42, "linea": 17.96, "sonda": 17.07, "libre4": 17.03, "sin4": 14.35, "polvo": 17.59, "comprime": 21.31, "traspaso": 19.47, "sin5": 15.73, "libre6": 16.02, "sin6": 14.66, "rechazo": 17.55, "retira": 19.41, "estribo": 20.41, "libre8": 14.46, "alinea": 15.08, "cierra": 15.98, "falta": 20.26, "sale": 17.53, "retiene": 14.96, "linea2": 14.89, "retenida": 12.63, "limpia": 20.39, "aspira": 17.19, "asb": 25.55}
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

// Marco de C117. La envolvente de radio variable conserva el extremo real
// de cada mitad y añade unas centésimas para cubrir el aro dibujado.
function superficiesSalidaModelo(t,across,forward){
 const p=fasesSalida(t)
 const slope=.32,base=56,entrance=109
 const launch=64.81
 const angle=Math.atan2(1,-slope)*suaveSalida(intervaloSalida(p.flight,.20,.76))
 const advance=6*suaveSalida(intervaloSalida(p.flight,0,.29))
 const arriving=suaveSalida(intervaloSalida(p.flight,.52,1))
 const oral=forward+advance+(113-forward)*arriving+97*p.slide
 const lateral=across*(1-.22*arriving)*(1-p.slide)**1.65
 const floor=base-slope*(oral-entrance)
 const normalSupport=Math.cos(angle)+slope*Math.sin(angle)
 const pad=Math.hypot(1,slope)
 const clearance=-Math.min(2.56*normalSupport-1.84*pad,-5.25*normalSupport-1.62*pad)
 const onFloor=floor+clearance
 let y=Math.max(42.6,26+9.79*p.approach+22.21*p.lift+6.81)
 if(p.flight>0||p.slide>0)y=onFloor+(launch-onFloor)*(1-p.flight*p.flight)
 return {oral,lateral,y,angle,onFloor}
}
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
 if(!baseGLB)baseGLB=new loader().loadAsync(files['GKF2600.glb']||'GKF2600.glb?v=apoyo2').catch(err=>{baseGLB=null;throw err})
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
  if(id=='estribo'){h=17;r=100;height=42;e=5.98;angle=.28}
  if(z==9){h=43;angle=.31;height=62;e=10.72}
  if(z==10||z==11){e=z+2.4;r=129;h=42;height=145}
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
   part.material=enabled?lidGlass:white
   if(part.edge)part.edge.material=enabled?lidEdges:edge
  }
  flag()
 }
 function setup(s,kind){
  id=s[0];z=s[1];caseId=kind;active=[];stage.replaceChildren(view,overlay)
  for(let o of stageParts){
   let {est,mov,label,ref}=o.userData
   o.visible=id=='mapa'?est==14||['upper','lower'].includes(mov):est==z
   if(z==11&&mov=='salidaComun')o.visible=true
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
   const ghost=id!='mapa'&&(/Depósito|Embudo|Cubierta|Bloque orientador|Almacén|Guía de salida|Poste de cierre|Perno de apriete del poste|Manguera de cables|Mando de apriete del cabezal/.test(label)||z==5&&mov=='disk'||z==5&&id=='comprime'&&mov=='press')
   o.material=ghost?glass:mov&&!['upper','lower','torre','feed'].includes(mov)?motion:white
   if(!o.edge&&o.geometry.attributes.position.count<100000){
    o.edge=new T.LineSegments(new T.EdgesGeometry(o.geometry,35),edge);o.add(o.edge)
   }
   if(o.edge)o.edge.material=ghost?weak:edge
  }
  showThroughLid($('lid3').getAttribute('aria-pressed')=='true')
  config()
 }
 function salida3D(t,n){
  const outer=station(10.5,1,0)
  const right=outer.clone().cross(vec(0,1,0)).negate()
  const seat=station(n,n==11?97.25:102.75,0)
  const {oral,lateral,y,angle}=superficiesSalidaModelo(t,seat.dot(right),seat.dot(outer))
  const axis=outer.clone().multiplyScalar(Math.sin(angle)).add(vec(0,Math.cos(angle),0))
  return {position:outer.multiplyScalar(oral).addScaledVector(right,lateral).add(vec(0,y,0)),axis}
 }
 function update(t){
  const smooth=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)},f=(a,b)=>smooth((t-a)/(b-a)),pulse=(a,b,c,d)=>f(a,b)-f(c,d)
  const failed=caseId==1,late=caseId==2
  const pSalida=fasesSalida(t)
  const ascenso=9.79*pSalida.approach+22.21*pSalida.lift-32*pSalida.returning
  const lift=z==7?22.7*pulse(.26,.58,.73,.94):id=='cierra'||id=='falta'?12.59*pulse(.17,.53,.68,.96):z==10&&!late||z==11?ascenso:z==12?19*pulse(.16,.41,.72,.94):0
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
  if(z==7&&failed){
   const apart=f(.59,.91)
   yc=Math.max(yc,21.24+22.7*f(.26,.58)+6.81)+6.5*f(.58,.71)-4*apart
   upperR+=57*apart
   ang=-1.25*apart
  }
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
  tapa.visible=id!='estribo'&&!(failed&&id=='retira'&&t>.87)&&!(id=='sale'&&t>=salidaFases.fin)&&!(id=='aspira'&&t>.78)&&!(z>10&&!late)
  cuerpo.visible=tapa.visible&&!(late&&z>=9)
  for(let obj of [tapa,cuerpo])obj.quaternion.setFromAxisAngle(station(z+3,1,0),ang)
  dose.visible=id=='comprime'||id=='traspaso'
  if(id=='traspaso')dose.position.copy(station(5,122.91,50.9-14.4*f(.31,.54)))
  if(id=='comprime'){
   let u=Math.min(4.999,f(.04,.93)*5),j=Math.floor(u),theta=(j+1+(j===4?0:smooth((u-j-.8)/.2)))*Math.PI/3
   dose.position.set(R5-59.6*Math.cos(theta),50.9,59.6*Math.sin(theta))
  }
  otraTapa.visible=otroCuerpo.visible=id=='linea'||z==11&&t<salidaFases.fin
  if(id=='linea'){
   otraTapa.position.copy(station(2,97.25,60-17.4*f(.16,.51)))
   otroCuerpo.position.copy(otraTapa.position);otroCuerpo.position.y-=3.6*f(.53,.85)
   otraTapa.rotation.set(0,0,0);otroCuerpo.rotation.set(0,0,0)
  }
  if(id=='sale'||z==11){
   // Trayectoria en el marco de la canaleta C117. Un ascenso axial, un
   // tramo libre antes de la tapa y un deslizamiento bajo sus nervios.
   const {position,axis}=salida3D(t,z)
   for(const o of z==11?[otraTapa,otroCuerpo]:[tapa,cuerpo]){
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
 return {setup,update,config,showThroughLid,zoom(factor){cam.zoom=Math.max(.5,Math.min(9,cam.zoom*factor));cam.updateProjectionMatrix();flag()}}
}
const guia=(()=>{
 const external=icon('M6 18L18 6M7 6H18V17'),pad=n=>String(n).padStart(2,'0'),fmt=s=>Math.floor(s/60)+':'+pad(Math.floor(s%60))
 const pos=[[282,159],[319,153],[346,161],[369,183],[373,215],[369,241],[350,263],[319,275],[284,267],[257,250],[248,217],[255,181]]
 const icoPlay=icon('M6 4L20 12 6 20Z'),icoPause=icon('M8 4V20M16 4V20'),icoAudio=icon('M4 9H8L13 4V20L8 15H4Z M16 8Q20 12 16 16 M19 5Q26 12 19 19'),icoMute=icon('M4 9H8L13 4V20L8 15H4Z M16 9L22 15M22 9L16 15')
 const flex=(s,b)=>'<span class="long">'+s+'</span><span class="short">'+b+'</span>'
 const root=$('guide'),stageG=$('drawing'),audio=new Audio()
 const entries=[['Llenado y salida','Una cápsula conforme'],['La cápsula no se abre','Rechazo en la posición 7'],['Falta el cuerpo al cerrar','Retirada en la posición 12']]
 let aux=false,routeId=0,index=-1,seconds=0,playing=false,sound=true,rate=1,lastTick=0,mode='anime',lastDraw=-1,atEnd=false,exited=false,ticket=0,waitAudio=false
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
    else if(ms-lastDraw>40){lastDraw=ms;progress()}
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
   let start=()=>{if(on()&&mode=='model'&&rev===request){live3.setup(now(),routeId);live3.update(seconds/length());render(seconds/length())}}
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
  pause();aux=asb;if(aux)mode='anime';index=k;seconds=q*length();atEnd=false;if(mode!='model')mode='anime'
  $('stepForward').onclick=()=>aux?go(index,false):index<list().length-1?go(index+1,playing):atEnd?home():finish()
  if(!on()||!$('start').hidden)visible(false)
  const [id,z,pg,h,state,desc,extra]=now()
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
  if(momentoContacto[id]!=null)button($('branch'),'Ver contacto en el corte',()=>{
   pause();mode='anime';seconds=length()*momentoContacto[id];buildView();progress();controls()
  })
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
  controls();progress();if(auto)play()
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
  if(e.key==','||e.key=='.'){pause();seek(Math.max(0,Math.min(1,(seconds+(e.key=='.'?1:-1)/24)/length())))}
 }
 return {home,explore,key,on,roce(){routeId=1;go(list().findIndex(r=>r[0]=='retira'),false,0,'roce')},asb(){routeId=0;go(stationIndex(3),false,0,true)},context(){$('stationProcess').hidden=zone<1||zone>12||!paths[0].some(s=>s[1]==zone&&s[0]!='mapa');if(index<0){
   $('guidedBack').innerHTML=back+'Inicio'
   $('guidedBack').title='Regresar a los recorridos'
   $('guidedBack').removeAttribute('aria-current')
  }},start(i,k=0,auto=false){routeId=i;go(k,auto)},renderAt(i,k,t){if(routeId!==i||index!==k){routeId=i;go(k,false)}seconds=t*length();progress()}}
})()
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
 const EJE_MESA=Vec(75.5,0,11),EJE_Y=Vec(0,1,0),GIRO_MESA=new T.Quaternion().setFromAxisAngle(EJE_Y,Math.PI/6)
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
  if(m=='lift')o.position.y+=(e==7||e==9?pose:0)+f*({7:22.7-pose,9:12-pose,10:32,11:32,12:21}[e]||0)
  if(m=='sense')o.position.y-=4*f
  if(m=='mag')o.position.y-=3*f
  if(m=='vac')o.position.y+=1.4*f
  if(m=='slide')o.position.add(radial(e,-6*f,0))
  if(m=='press')o.position.y+=e==5?pose-f*(13+pose):-f*10
  if(m=='gate0')o.position.add(radial(5,(refSpec?.abierta||f)*DES5,0))
  if(m=='screw')girar5(o,clock*2*Math.PI,-26.3)
  if(/^(disk|gate)/.test(m))girar5(o,Math.max(0,(clock-.76)/.24)*Math.PI/3)
  if(m=='drive'){let a=clock*2*Math.PI;o.rotation.x=a;o.position.y+=70*(Math.cos(a)-1);o.position.z+=70*Math.sin(a)}
  // La lámina 8-104-308-377 dibuja la torreta descentrada y girada 30° en la mesa. Falta confirmar hacia qué lado.
  if(id==0&&e>0){o.position.sub(EJE_MESA).applyAxisAngle(EJE_Y,Math.PI/6);o.quaternion.premultiply(GIRO_MESA)}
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
 C105:{img:'C105',width:6620,x:850,y:2110,w:1160,h:820,scale:21.4852213,est:7,sen:.267298626,p:[0,100,21.24],uv:[871.75,2239.83333],ref:'8-104-308-177',page:'Catálogo · 105',label:'Estribo'},
 E105:{img:'C105',width:6620,x:1700,y:2470,w:1760,h:2000,scale:21.4852213,est:7,sen:.267298626,p:[0,100,43.94],uv:[1228.45,2294.97],ref:'8-104-307-336',page:'Catálogo · 105',label:'Embudo'},
 M105:{img:'C105',width:6620,x:5480,y:880,w:820,h:680,scale:7.15598,est:7,sen:.57735027,p:[0,100,43.94],uv:[5345,865],pose:22.7,ver:u=>u.page=='C105',page:'Catálogo · 105',label:'Estación 7 montada'},
 M103:{img:'C103',width:6622,x:5290,y:1040,w:560,h:1060,scale:7.15598,est:7,sen:.57735027,p:[0,100,43.94],uv:[5170,819],pose:26.4,ver:u=>u.page=='C103',page:'Catálogo · 103',label:'Biela y manguera'},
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
 const direct={apertura:[0,5],llenado:[0,9],compresion:[0,10],traspaso:[0,11],descarte:[1,11],fallo:[1,5],faltante:[2,16],salida:[0,18],limpieza:[0,20]}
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
