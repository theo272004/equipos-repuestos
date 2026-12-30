// Contenido de la guía. Nada de aquí es de memoria:
//   pag    = página del PDF GKF2600-manual-instrucciones-es.pdf que lo respalda
//   planta = reporte de mantenimiento de Farmacápsulas (id de la bitácora)
// Campos de escena: cam [estación, radio, altura, encuadre, giro, elevación], luz (pieza en ámbar),
// velo (pieza translúcida), sin (pieza oculta), modo (ciclo | rechazo | salida | quieto).

export const funciona=[
{est:0,t:'Una fábrica en una vuelta',d:'La torreta gira y se detiene doce veces. En cada parada le hacen algo a la cápsula. Sigue la naranja.',
 cam:[0,0,30,165,7.4,.95],vista:'torreta',pag:67},
{est:1,t:'Entra y se abre',d:'La cápsula cae derecha en su hueco. Abajo hay vacío: el cuerpo baja, apoyado en un pasador, y la tapa se queda arriba.',
 cam:[1,100,46,34,1.9,.42],rayos:1,luz:/^[12]\|vac/,velo:/Bloque orientador|Depósito|Almacén|Corredera/,sin:/Guías de clas/,nombre:'Zapata de vacío',pag:73},
{est:3,t:'Le preguntan: ¿estás?',d:'Unos pasadores bajan y tocan cada hueco. Si no hay tapa, la máquina anota cuál falta.',
 cam:[3,100,56,38,2.1,.55],luz:/Pasadores de exp/,velo:/Caja de exp/,nombre:'Pasadores que tocan',pag:74},
{est:5,t:'Se llena de polvo',d:'El polvo cae en un disco con huecos. Cinco pistones lo aprietan, uno tras otro, y el sexto lo empuja dentro del cuerpo.',
 cam:[5,172,62,96,3.6,.75],vista:'dosis',rayos:1,luz:/Compresión \d$|^5\|press\|Traspaso/,nombre:'Pistones',pag:76},
{est:7,t:'Saca la que quedó mal',d:'Si la cápsula no se abrió, sobresale por debajo. El estribo la empuja y el aire se la lleva. Las tapas buenas ni se mueven.',
 cam:[7,102,42,31,-1.9,.42],modo:'rechazo',luz:/Estribo/,velo:/Embudo|Cubierta del emb|Conducto/,nombre:'Estribo de expulsión',pag:78},
{est:9,t:'Se cierra',d:'Tapa y cuerpo vuelven a quedar en línea. Un empujador sube el cuerpo y lo mete en la tapa.',
 cam:[9,100,40,32,1.75,.3],rayos:1,luz:/Empujadores/,velo:/Placa de cierre|Contrasoporte|Poste|Placa guía|Palpadores|Tubo/,sin:/Mando|Manguera|Sensores|Tapa del cab|reglaje|Presostato|Tornillo de fij/,nombre:'Empujadores de cierre',pag:80},
{est:10,t:'Sale lista',d:'Los expulsores la levantan y cae por la canaleta. Cada golpe que ves está calculado con su peso y sus choques.',
 cam:[10.5,140,42,70,2.7,.95],modo:'salida',luz:/Árboles de guía/,velo:/Desvío|Tapa ranurada/,nombre:'Expulsores',pag:81},
{est:12,t:'Limpia y vuelve a empezar',d:'Soplan y aspiran los huecos vacíos. El segmento queda listo para recibir cápsulas otra vez.',
 cam:[12,98,30,44,1.9,.5],luz:/Punzones de limpieza|Portatoberas/,velo:/Bloque de limpieza|Aspiración de/,nombre:'Toberas de limpieza',pag:82},
{est:0,t:'Eso es todo',d:'Doce paradas y vuelve a comenzar. Desliza la rueda para mover la máquina a tu ritmo, o toca cualquier pieza para saber su nombre.',
 cam:[0,0,30,165,7.4,.95],vista:'torreta',fin:'funciona'}
]

const seguro={t:'Primero, tus manos',d:'Para la máquina. Desconéctala y asegúrala para que nadie la encienda. Avisa al operador y pon el rótulo en el interruptor.',
 seguro:1,cam:[0,0,120,420,8.6,.35,0],vista:'entera',pag:297,boton:'Ya está asegurada'}
const probar=(est,cam,extra={})=>({t:'Prueba despacio',conecta:1,d:'Quita herramientas, da RESET y revisa las protecciones. Mueve la máquina en marcha paso a paso y mira que nada se toque.',
 cam,est,pag:297,pag2:102,...extra})

export const casos=[
{id:'tiempos',est:5,t:'Se perdieron los tiempos',s:'Se oye un golpe, o el disco choca con los pistones',alarmas:[43,47,57,87,88,89,90,91],
 pasos:[
 {t:'Así trabaja a tiempo',d:'El disco para. El hueco queda justo debajo. Solo entonces baja el pistón. Eso son «los tiempos»: que cada pieza llegue cuando le toca.',
  cam:[5,150,58,62,3.4,.5],vista:'dosis',luz:/Compresión \d$|^5\|press\|Traspaso/,nombre:'Pistones'},
 {t:'Y así se pierden',d:'El disco llega corrido. El pistón ya no encuentra el hueco y golpea. Mueve el control y míralo.',
  cam:[5,150,58,62,3.4,.5],vista:'dosis',desfase:1,luz:/Disco dosificador$/,nombre:'Disco corrido',nota:'Desfase exagerado para que se vea.',
  planta:['H20260825-0571','24 ago 2026. El disco chocaba con los pines y la alarma no se dejaba restablecer.']},
 {t:'¿Qué número sale en la pantalla?',d:'Ese número dice por dónde empezar.',cam:[0,215,330,300,8.25,.22,-105],vista:'panel',luz:/Panel de operador/,
  opciones:[['43','Algo está trabado','trabado'],['47','Los motores no coinciden','referencia'],['91','No encuentra su punto','referencia'],['90 o 57','Un motor quedó corrido','quien'],['87, 88 u 89','Falla del motor de polvo','servo'],['Ninguno','Solo se oye o se ve','seguro']]},

 {id:'trabado',t:'43: algo está trabado',d:'El motor principal no puede girar. Busca en todo lo que él mueve: una pieza suelta, una herramienta, polvo apretado. Quita lo que encuentres.',
  cam:[0,0,-20,230,5.6,.3],vista:'motor',luz:/^13\|/,nombre:'Eje principal',pag:304,
  planta:['H20260824-0554','24 ago 2026. Había producto compactado y pegado en el disco, y los pines no bajaban.'],ir:'seguro'},
 {id:'servo',t:'87, 88 u 89: el motor de polvo avisa',d:'Da RESET. Si vuelve, anota el código que acompaña a la 89 y entrégalo al técnico eléctrico: ese código dice la causa exacta.',
  cam:[5,215,10,120,3.2,.35],vista:'motor5',luz:/reductor|correa dentada|embrague/,nombre:'Motor de la estación de polvo',pag:310,ir:'seguro'},
 {id:'referencia',t:'47 o 91: buscar la posición',d:'Los motores perdieron la cuenta de dónde están. El técnico hace el «desplazamiento de referencia». Si salió la 91, mira antes el sensor y su cable.',
  cam:[5,215,10,120,3.2,.35],vista:'motor5',luz:/reductor|correa dentada/,nombre:'Motor de la estación de polvo',pag:304,pag2:310,
  nota:'Durante ese movimiento nadie se acerca: la máquina se mueve sola (manual, pág. 29).',ir:'seguro'},

 {id:'seguro',...seguro},
 {t:'¿El disco está limpio y libre?',d:'El polvo apretado en el disco frena los pistones y corre el tiempo. Desmonta, limpia el disco y las seis correderas.',
  cam:[5,182,50,72,3.4,.8],vista:'dosis',luz:/Disco dosificador$|Correderas$/,nombre:'Disco y correderas',pag:331,
  planta:['H20260824-0554','24 ago 2026. Disco con producto pegado.']},
 {t:'Mira las correas',d:'Una correa floja corre el tiempo. Si está dañada, se cambia. Si está floja, se tensa sin pasarse: 154 Hz la del motor y 90 Hz la de la dosificadora, ± 5.',
  cam:[5,232,-60,105,3.6,.2],vista:'motor5',luz:/correa dentada|polea tensora/,nombre:'Correa y tensor',pag:558,pag2:559,
  nota:'La correa del motor principal también va a 154 Hz (pág. 548) y la de la torreta a 90 Hz (pág. 549).',
  planta:['H20260825-0575','25 ago 2026. La correa principal estaba floja y el tiempo mecánico perdido.']},
 {t:'¿Los pines caen solos?',conecta:1,d:'Con la guía de pistones abajo, mete los pasadores de extracción. Si bajan por su propio peso, el disco está centrado. Si se traban, hay que orientar el disco.',
  cam:[5,150,60,58,3.4,.6],vista:'dosis',luz:/Guía de punzones/,nombre:'Guía de pistones',pag:420},
 {t:'¿Ya quedó a tiempo?',d:'Si no cambiaste correas ni hubo una reparación grande, prueba la máquina. Si las cambiaste, falta poner los motores en cero.',
  cam:[5,150,58,62,3.4,.5],vista:'dosis',opciones:[['Probar','No cambié correas','probar'],['Poner en cero','Cambié correas o motor','quien']]},

 {id:'quien',t:'Poner en cero: solo un técnico',d:'Un cero mal puesto hace chocar las piezas. Lo hace personal formado, y solo después de cambiar correas o de una reparación grande.',
  cam:[0,0,-20,230,5.6,.3],vista:'motor',luz:/^13\|/,nombre:'Eje principal',pag:260,seguro:1,
  nota:'El manual que tenemos no trae la marca mecánica entre el disco y la torreta. Esa referencia la da quien ya la ha puesto en planta.',
  planta:['H20261208-2897','8 dic 2026. Se aflojó la correa de transmisión, se ubicó el tiempo de giro, luego el de las correderas y el de entrega.'],boton:'Soy técnico'},
 {t:'Cero 1 · Suelta el freno',conecta:1,d:'Cierra todas las puertas y saca las manos. En Modo de servicio pulsa «Abrir freno retención», luego Ok, y elige el accionamiento principal.',
  cam:[0,215,330,300,8.25,.22,-105],vista:'panel',luz:/Panel de operador/,nombre:'Pantalla',pag:267,pag2:268},
 {t:'Cero 2 · Lleva el eje a 0°',conecta:1,hoja:260,corte:100,d:'Gira el accionamiento principal hasta que el indicador marque 0° en su borde superior. Después vuelve a poner el freno.',
  cam:[0,0,-40,180,5.6,.25],vista:'motor',luz:/^13\|drive/,nombre:'Eje principal',pag:260},
 {t:'Cero 3 · Guarda el cero',conecta:1,d:'Pulsa «Accionamientos cero» y Ok. Elige «Accionamiento GKF accionamiento principal» y Ok. Presiona ARRANQUE y espera.',
  cam:[0,215,330,300,8.25,.22,-105],vista:'panel',luz:/Panel de operador/,nombre:'Pantalla',pag:261},
 {id:'probar',...probar(5,[5,150,58,62,3.4,.5],{vista:'dosis',luz:/Compresión \d$|^5\|press\|Traspaso/})},
 {fin:'caso'}
 ]},

{id:'vacio',est:1,t:'Las cápsulas no abren',s:'Salen enteras o sale la alarma 275',alarmas:[272,273,275],
 pasos:[
 {t:'Ni poco ni mucho vacío',d:'Con poco, el cuerpo no baja y la cápsula sigue entera. Con mucho, el cuerpo puede rebotar y parece que no abrió. Mueve el control.',
  cam:[1,102,39,25,1.9,.24],rayos:1,ajuste:'vacio',ancla:/^1\|slide/,luz:/^[12]\|vac/,velo:/Bloque orientador|Depósito|Almacén|Corredera|Cápsulas en/,sin:/Guías de clas/,nombre:'Abren bien',nota:'Cuántas fallan es solo un ejemplo.',pag:396},
 {t:'¿La bomba está prendida?',d:'Mira que la bomba de vacío esté conectada y que ninguna manguera tenga fuga.',cam:[1,100,30,60,1.9,.35],luz:/^[12]\|vac/,nombre:'Aquí llega el vacío',pag:328},
 seguro,
 {t:'Limpia el filtro de vacío',d:'Suelta la palanca, abre las 4 pinzas y saca el filtro. Sóplalo de adentro hacia afuera. Sopla también el interruptor de presión.',
  hoja:546,cam:[1,100,30,60,1.9,.35],pag:546,planta:['H20260930-1396','30 sep 2026. La alarma de vacío se quitó limpiando los filtros.']},
 {t:'Revisa las zapatas',d:'Saca restos de cápsula de los huecos. La cara que sella debe estar plana y sin golpes. Si está torcida, se cambia.',
  cam:[1,88,20,32,1.9,.7],vista:'zapata',luz:/^1\|vac/,nombre:'Zapata de vacío',pag:553},
 {t:'¿Está en el número correcto?',d:'Los pasadores separadores guían el cuerpo al bajar. Su altura se pone en el cabezal digital, según el tamaño de la cápsula.',
  hoja:394,corte:56,cam:[1,100,30,60,1.9,.35],tabla:['Número del cabezal por tamaño',[['00',0],['0',12],['1',24],['2',32],['3',42],['4',56],['5',75]]],pag:394,pag2:395},
 {t:'Ajusta el vacío',conecta:1,d:'Empieza en −0,1 bar con la válvula reguladora. Sube de a poquito, hasta −0,4 como máximo, hasta que todas abran.',
  cam:[1,100,46,34,1.9,.42],rayos:1,luz:/^[12]\|vac/,velo:/Bloque orientador|Depósito|Almacén|Corredera/,sin:/Guías de clas/,nombre:'Zapata de vacío',pag:396,
  nota:'Si el cuerpo rebota, baja el vacío y revisa los pasadores separadores: pasa cuando faltan o están mal ajustados.'},
 {t:'¿Y si son las cápsulas?',d:'Cápsulas calientes, ovaladas o pegadas no abren bien. Déjalas tomar la temperatura del cuarto y prueba con otro lote.',cam:[1,55,150,75,1.9,.5],luz:/feed/,sin:/Depósito|Almacén/,nombre:'Cápsulas en la entrada',pag:298},
 probar(1,[1,100,46,40,1.9,.55],{velo:/Bloque orientador|Depósito|Almacén/,sin:/Guías de clas/}),{fin:'caso'}
 ]},

{id:'entrada',est:1,t:'No entran cápsulas',s:'Huecos vacíos o una pista tapada',alarmas:[280,281,300,301,302,303,304,305,306,307,308,309,310,311,312,313,314,315,316,317,...Array.from({length:18},(_,i)=>731+i),759,...Array.from({length:18},(_,i)=>761+i),789],
 pasos:[
 {t:'Un hueco siempre vacío',d:'Si el mismo hueco falla vuelta tras vuelta, su pista está tapada. La alarma te dice cuál: 1/4 es fila 1, hueco 4.',cam:[1,95,85,75,2.2,.45],falla:'vacia',luz:/Almacén/,nombre:'Pistas de cápsulas',pag:332},
 {t:'¿Hay cápsulas arriba?',d:'Mira el depósito y el tubo que lo llena. Si usas transportador, revisa que su tapa esté cerrada y que tenga aire.',cam:[1,70,150,85,2,.5],luz:/^[12]\|\|Depósito/,nombre:'Depósito de cápsulas',pag:329,
  planta:['H20261123-2540','23 nov 2026. La tubería de la tolva estaba tapada. Se limpió y volvió a entrar.']},
 seguro,
 {t:'Pasa el cepillo por la pista',d:'Limpia con un cepillo la pista del hueco que indica la alarma. Si salió la 789, el hueco tapado es del segmento de abajo y te espera en la parada 4.',cam:[1,95,85,65,2.2,.45],luz:/Almacén/,nombre:'Pista del almacén',pag:332,pag2:353},
 {t:'¿La corredera empuja bien?',conecta:1,d:'En su punto más adelante debe asomar la tapa de 1 a 2 mm. Si empuja de más o de menos, se ajusta con un tornillo.',cam:[1,95,60,38,2.2,.5],luz:/slide/,velo:/Bloque orientador|Guías/,sin:/Almacén|Depósito/,nombre:'Corredera',pag:388,
  nota:'Con cápsulas normales no hace falta mover este ajuste.',planta:['H20260831-0711','30 ago 2026. Había un trinche flojo y la base del bloque corrida.']},
 {t:'¿Suelta una sola por pista?',conecta:1,d:'Si caen dos, baja la leva de liberación. Si no cae ninguna, súbela. Prueba después de cada cambio.',hoja:390,cam:[1,95,60,38,2.2,.5],pag:390},
 probar(1,[1,95,75,70,2.2,.45]),{fin:'caso'}
 ]},

{id:'polvo',est:5,t:'El polvo no llega o se frena',s:'Falta producto, o la estación queda dura',alarmas:[276,288,289,290,291,294,460,461,462],
 pasos:[
 {t:'¿Qué está pasando?',d:'Son dos problemas distintos.',cam:[5,182,95,125,3.3,.45],vista:'estacion5',luz:/Tornillo de transporte|Depósito de polvo/,nombre:'Tornillo que baja el polvo',
  opciones:[['Falta producto','Alarma 291, 294 o 460','falta'],['Está frenada','Alarma 290, no gira','frenada']]},
 {id:'falta',t:'Mira el nivel',d:'¿Hay polvo en el depósito? Si hay y no baja, puede ir lento el tornillo que lo empuja.',cam:[5,184,235,155,3.3,.2],vista:'estacion5',ancla:/Depósito de polvo/,luz:/Depósito de polvo|Tornillo de transporte/,nombre:'Depósito de polvo',pag:331},
 {id:'sensor',t:'Limpia el sensor',d:'Asegura la máquina y mira que el sensor esté enchufado. Si tiene polvo pegado, cree que está lleno: límpialo. Revisa también el cable.',seguro:1,cam:[5,205,82,62,.7,.45],vista:'estacion5',solo:1,luz:/Sensor de nivel/,nombre:'Sensor de nivel',pag:331,
  planta:['H20261016-1783','16 oct 2026. El microgránulo se pegaba al sensor. Se limpió y volvió a bajar.'],ir:'probar'},
 {id:'frenada',...seguro},
 {t:'Límpiala por completo',d:'Desmonta la estación. Limpia el disco y todas las correderas. Si el acople del engranaje se soltó, vuelve a acoplarlo.',cam:[5,182,50,72,3.4,.8],vista:'dosis',luz:/Disco dosificador$|Correderas$/,nombre:'Disco y correderas',pag:331},
 {t:'Dale aire al disco',d:'Entre el disco y su anillo va el grueso de una corredera más 0,05 mm. Si el polvo es pegajoso, dale 0,1. Mide en varios puntos y repite cinco veces.',cam:[5,182,48,72,3.4,.45],vista:'dosis',luz:/^5\|gates\|Correderas|Anillo base/,nombre:'Correderas y anillo',pag:417},
 {id:'probar',...probar(5,[5,172,62,96,3.6,.75],{vista:'dosis'})},{fin:'caso'}
 ]},

{id:'rechazo',est:7,t:'Bota cápsulas buenas',s:'O se chupa las tapas en la parada 7',alarmas:[],
 pasos:[
 {t:'Lo que debería pasar',d:'Solo sale la cápsula que quedó entera. La tapa buena no se mueve: el botador entra en su hueco sin levantarla.',cam:[7,102,42,31,-1.9,.42],modo:'rechazo',luz:/Estribo/,velo:/Embudo|Cubierta del emb|Conducto/,nombre:'Estribo de expulsión',pag:461},
 {t:'¿Qué ves?',d:'Elige lo que más se parece.',cam:[7,102,42,45,-1.9,.42],modo:'rechazo',velo:/Embudo|Cubierta del emb|Conducto/,opciones:[['Se lleva tapas buenas','El aire está fuerte','aire'],['Roza o golpea al subir','Botadores doblados','seguro'],['Rechaza cerradas buenas','Mira la parada 9','cierre']]},
 {id:'cierre',t:'El problema está en el cierre',d:'Si la cápsula ya está bien cerrada, quien duda es el sensor de la parada 9. Límpialo y revisa la altura del bloque.',cam:[9,100,85,60,1.8,.4],luz:/Sensores de cierre|Palpadores/,nombre:'Sensores de cierre',pag:499,planta:['H20261016-1779','16 oct 2026. Rechazaba cápsulas buenas. Se limpiaron los sensores y se ajustó la altura del bloque.'],ir:'fin'},
 {id:'aire',t:'Baja la aspiración',d:'Suelta la empuñadura en estrella y mueve la corredera. Está bien cuando se lleva todas las que suben y ninguna tapa.',cam:[7,120,25,60,-1.9,.35],luz:/Corredera de rechazo/,nombre:'Corredera de aire',pag:461,ir:'probar'},
 {id:'seguro',...seguro},
 {t:'Revisa los botadores',d:'Saca el tornillo y el estribo. Un botador doblado roza o empuja tapas buenas. Cámbialo.',cam:[7,102,38,28,-1.9,.5],vista:'estribo',luz:/Estribo/,nombre:'Botadores',pag:458,planta:['H20261203-2811','3 dic 2026. Botadores doblados: se cambiaron los peores y se enderezaron los demás.']},
 {t:'¿Los anillos son los del formato?',d:'Al montar, los anillos de altura cambian con el tamaño de la cápsula. Mira la tabla y ponlos en ese orden.',cam:[7,125,30,40,-1.7,.4],luz:/Arandela de formato|Arandela de ajuste/,velo:/Embudo|Cubierta del emb|Conducto|Escuadra/,nombre:'Anillos de formato',pag:459},
 {id:'probar',...probar(7,[7,102,42,45,-1.9,.42],{velo:/Embudo|Cubierta del emb|Conducto/})},{id:'fin',fin:'caso'}
 ]},

{id:'cierre',est:9,t:'Cierran mal o se aplastan',s:'Largas, abolladas o rajadas',alarmas:[],
 pasos:[
 {t:'¿Cómo salen?',d:'La forma de la cápsula ya dice qué ajustar.',cam:[9,100,40,32,1.75,.3],rayos:1,luz:/Empujadores/,velo:/Placa de cierre|Contrasoporte|Poste|Placa guía|Palpadores|Tubo/,sin:/Mando|Manguera|Sensores|Tapa del cab|reglaje|Presostato|Tornillo de fij/,nombre:'Empujadores de cierre',pag:298,
  opciones:[['Abolladas','Cierra demasiado','ver'],['Largas','Le falta cerrar','ver'],['Rajadas o montadas','Van muy llenas','llenas'],['Torcidas','Los segmentos no casan','alinear']]},
 {id:'llenas',t:'Llevan demasiado polvo',d:'El polvo sobresale del cuerpo y la tapa se raja al bajar. Ajusta la estación de polvo antes de tocar el cierre.',cam:[5,150,58,62,3.4,.5],vista:'dosis',luz:/Compresión \d$/,nombre:'Pistones de compresión',pag:298,ir:'fin'},
 {id:'alinear',t:'Tapa y cuerpo no quedan en línea',d:'El segmento de arriba no está justo encima del de abajo. Hay que alinearlo. Es trabajo de técnico, con la máquina asegurada.',seguro:1,cam:[9,100,42,40,1.75,.3],vista:'segmentos',luz:/upper/,nombre:'Segmento superior',pag:298,ir:'fin'},
 {id:'ver',t:'Todo depende de esta altura',d:'Si el empujador sube poco, la cápsula queda larga. Si sube de más, la aplasta contra el tope de arriba. Mueve el control y míralo.',cam:[9,100,39,25,1.75,.2],rayos:1,ajuste:'cierre',ancla:/Placa guía de palp/,luz:/Empujadores/,velo:/Contrasoporte|Poste|Palpadores|Sensores|Tapa del cab|Placa de cierre/,sin:/Mando|Manguera|reglaje|Presostato|Tornillo de fij/,nombre:'Bien cerrada',nota:'Movimiento exagerado para que se vea.',pag:499},
 {id:'ajuste',t:'Busca el punto más alto',d:'Con cápsulas cerradas en el segmento, mueve la máquina paso a paso hasta que los empujadores estén arriba del todo.',cam:[9,100,40,32,1.75,.3],rayos:1,fijo:.3,luz:/Empujadores/,velo:/Placa de cierre|Contrasoporte|Poste|Placa guía|Palpadores|Tubo/,sin:/Mando|Manguera|Sensores|Tapa del cab|reglaje|Presostato|Tornillo de fij/,nombre:'Empujadores arriba',pag:497},
 seguro,
 {t:'Que asome 1 a 1,5 mm',d:'Gira el tornillo de ajuste hasta que la cápsula sobresalga entre 1,0 y 1,5 mm del segmento.',cam:[9,105,5,62,1.75,.25],fijo:.3,luz:/Tornillo regulador/,velo:/Contrasoporte|Poste|Placa guía|Palpadores|Tubo/,sin:/Mando|Manguera|Sensores|Tapa del cab|reglaje|Presostato|Tornillo de fij/,nombre:'Tornillo de ajuste',pag:497,
  planta:['H20261122-2501','22 nov 2026. Salían largas y con domos. Se ajustó la estación de cierre.']},
 {t:'Deja espacio arriba',d:'Entre la cápsula cerrada y el contrasoporte deben quedar al menos 0,5 mm. Si no, la aplasta.',cam:[9,100,60,48,1.75,.3],fijo:.3,luz:/Contrasoporte/,sin:/Mando|Manguera|Tubo|Presostato/,nombre:'Contrasoporte',pag:499},
 {id:'probar',...probar(9,[9,100,40,45,1.75,.4],{velo:/Contrasoporte|Poste|Placa guía|Palpadores|Tubo/})},{id:'fin',fin:'caso'}
 ]},

{id:'expulsor',est:10,t:'Un expulsor se trabó',s:'Alarma 195, 196 o de la 100 a la 144',alarmas:Array.from({length:45},(_,i)=>100+i).concat(195,196),
 pasos:[
 {t:'¿Cuál es?',d:'195 es la parada 10. 196 es la parada 11. De la 100 a la 144 la alarma trae fila y hueco: 2/7 es fila 2, hueco 7.',cam:[10.5,105,30,75,2.6,.5],luz:/^1[01]\|lift\|(Árboles|Bloque)/,velo:/Desvío|Canaleta|Tapa ranurada/,nombre:'Expulsores',pag:324,
  opciones:[['195 o 196','Se trabó y protegió','seguro'],['De 100 a 144','Un cilindro no llegó','cilindro']]},
 {id:'cilindro',...seguro},
 {t:'Mueve el cilindro a mano',d:'Sin aire, debe correr suave. Si está duro o partido, se cambia. Mira que su manguera esté puesta y sin fuga.',cam:[10,105,5,55,2.6,.3],vista:'cilindros',luz:/Regleta de cilindros/,nombre:'Cilindros',pag:324,planta:['H20261124-2553','24 nov 2026. El expulsor 2/7 tenía partido el pin del cilindro. Se cambió.'],ir:'sensor'},
 {id:'seguro',...seguro},
 {t:'Limpia los pasadores',d:'Mira cuál está pegado, límpialo y comprueba que suba y baje libre.',cam:[10.5,105,25,60,2.6,.45],luz:/^1[01]\|lift\|(Árboles|Bloque)/,velo:/Desvío|Canaleta|Tapa ranurada/,nombre:'Pasadores expulsores',pag:324,pag2:325,planta:['H20261212-2993','12 dic 2026. Se lubricó, se restableció y quedó trabajando.']},
 {id:'sensor',t:'Si se mueve bien, es el sensor',d:'Mira que esté enchufado, bien puesto y con el cable sano. Si falla, se cambia.',cam:[10,105,5,55,2.6,.3],vista:'cilindros',luz:/Sensores inductivos/,nombre:'Sensores',pag:324},
 probar(10,[10.5,120,40,75,2.7,.8],{velo:/Desvío|Tapa ranurada/}),{fin:'caso'}
 ]},

{id:'atasco',est:10,t:'Se atascó la salida',s:'Alarma 387 o 388',alarmas:[382,383,387,388],
 pasos:[
 {t:'Se llenó la canaleta',d:'Las cápsulas no están saliendo hacia adelante y se devuelven.',cam:[10.5,150,45,75,2.7,.95],modo:'salida',luz:/Canaleta/,velo:/Desvío|Tapa ranurada/,nombre:'Canaleta de salida',pag:338},
 seguro,
 {t:'Vacía la canaleta',d:'Saca las cápsulas. Después mira qué las frena más adelante: un elevador lleno, una caja o la máquina que sigue.',cam:[10.5,150,45,65,2.7,.95],luz:/Canaleta/,velo:/Desvío/,nombre:'Canaleta de salida',pag:338},
 {t:'¿Y el sensor?',d:'Si la canaleta está vacía y la alarma sigue, revisa el sensor de atasco y su cable.',cam:[10.5,150,45,65,2.7,.95],pag:338},
 probar(10,[10.5,150,45,70,2.7,.95],{velo:/Desvío|Tapa ranurada/}),{fin:'caso'}
 ]},

{id:'arranque',est:0,t:'No arranca o la pantalla falla',s:'Puertas, paro de emergencia, pantalla',alarmas:[1,2,3,48,49,51,52,53,54,62,63,78,358,368,...[389,390,391,392,393,394,395],274],
 pasos:[
 {t:'¿Qué ves?',d:'Empieza por lo más sencillo.',cam:[0,0,120,430,8.3,.3,0],vista:'entera',luz:/Panel de operador/,nombre:'Pantalla',opciones:[['Puerta','358, 368 o de 389 a 395','puertas'],['Paro de emergencia','53 o 63','paro'],['Falta aire','274','aire'],['Falla de un motor','1, 2, 3 o 48','motor'],['Error del programa','49, 51, 52, 54, 62 o 78','reinicio'],['Pantalla en blanco','No se ve nada','blanco']]},
 {id:'puertas',t:'Cierra bien las puertas',d:'La alarma dice cuál: arriba o abajo, delante o detrás. Ábrela y ciérrala hasta sentir el tope.',cam:[0,0,170,380,8.6,.25,0],vista:'entera',luz:/Marcos y tiradores/,nombre:'Puertas de protección',pag:338,pag2:339,ir:'fin'},
 {id:'paro',t:'Pregunta por qué lo pulsaron',d:'Suelta el botón solo cuando sepas la causa y no haya peligro para nadie. Después da RESET.',cam:[0,215,330,300,8.25,.22,-105],vista:'panel',luz:/Panel de operador/,nombre:'Pantalla y mando',pag:306,seguro:1,ir:'fin'},
 {id:'aire',t:'Abre el aire',d:'Mira la llave principal y el manómetro: debe marcar cerca de 6 bar. Escucha si alguna manguera pierde.',cam:[0,0,20,420,8.6,.2,0],vista:'entera',pag:328,planta:['H20261212-3011','12 dic 2026. El manómetro digital estaba apagado por un conector suelto.'],ir:'fin'},
 {id:'motor',t:'Da RESET una vez',d:'Si vuelve a salir, anota el código entre corchetes. Negativo es del propio motor. Positivo es del control. Con ese número sigue el técnico eléctrico.',cam:[0,0,-20,230,5.6,.3],vista:'motor',luz:/^13\|/,nombre:'Accionamiento principal',pag:303,pag2:304,ir:'fin'},
 {id:'blanco',t:'La máquina puede estar bien',d:'En diciembre la pantalla se fue a blanco y el computador seguía vivo: con un monitor conectado apareció el programa. Avisa al técnico eléctrico y prueba el reinicio.',cam:[0,215,330,300,8.25,.22,-105],vista:'panel',luz:/Panel de operador/,nombre:'Pantalla',planta:['insp-20261229-17333005-pantalla-hmi','29 dic 2026. La falla estaba en la pantalla o en su cable.']},
 {id:'reinicio',t:'Apaga completo y espera',d:'Apaga el interruptor principal. Espera a que el computador se apague del todo. Vuelve a encender.',cam:[0,-403,120,260,8.1,.3,0],vista:'entera',luz:/Armario/,nombre:'Armario eléctrico',pag:301,nota:'Al apagar pueden perderse contadores que no se habían guardado (alarma 78, pág. 307). Si no arranca, llama a Bosch.'},
 {id:'fin',fin:'caso'}
 ]}
]
