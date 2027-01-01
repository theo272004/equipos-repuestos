// Contenido de la guía. Nada de aquí es de memoria:
//   pag    = página del PDF GKF2600-manual-instrucciones-es.pdf que lo respalda
//   planta = reporte de mantenimiento de Farmacápsulas (id de la bitácora)
// Campos de escena: cam [estación, radio, altura, encuadre, giro, elevación], luz (pieza en ámbar),
// velo (pieza translúcida), sin (pieza oculta), modo (ciclo | rechazo | salida | quieto).

export const funciona=[
{est:0,t:'Una fábrica en una vuelta',d:'La torreta gira y se detiene doce veces. En cada parada le hacen algo a la cápsula. Sigue la cápsula naranja.',
 cam:[0,0,30,165,7.4,.95],vista:'torreta',pag:67},
{est:1,t:'Entra y se abre',d:'La cápsula cae derecha en su hueco. Abajo hay vacío: el cuerpo baja, apoyado en un pasador, y la tapa se queda arriba.',
 cam:[1,100,46,34,1.9,.42],rayos:1,luz:/^[12]\|vac/,velo:/Bloque orientador|Depósito|Almacén|Corredera/,sin:/Guías de clas/,nombre:'Zapata de vacío',pag:73},
{est:3,t:'¿Está la tapa?',d:'Unos pasadores bajan y tocan cada hueco. Si no hay tapa, la máquina anota cuál falta.',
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
  cam:[5,150,58,62,3.4,.5],vista:'dosis',desfase:1,luz:/Disco dosificador/,nombre:'Disco corrido',nota:'Desfase exagerado para que se vea.',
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
  cam:[5,182,50,72,3.4,.8],vista:'dosis',luz:/Disco dosificador|Correderas$/,nombre:'Disco y correderas',pag:331,
  planta:['H20260824-0554','24 ago 2026. Disco con producto pegado.']},
 {t:'Mira las correas',d:'Una correa floja puede correr el tiempo. Si está dañada, se cambia. Si está floja, se tensa sin pasarse: 154 Hz la del motor y 90 Hz la de la dosificadora, ± 5.',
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
 {t:'Un hueco siempre vacío',d:'Si el mismo hueco falla vuelta tras vuelta, mira si su pista está tapada. La alarma te dice cuál: 1/4 es fila 1, hueco 4.',cam:[1,95,85,75,2.2,.45],falla:'vacia',luz:/Almacén/,nombre:'Pistas de cápsulas',pag:332},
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
 {id:'sensor',t:'Limpia el sensor',d:'Asegura la máquina y mira que el sensor esté enchufado. Si tiene polvo pegado, puede creer que está lleno: límpialo. Revisa también el cable.',seguro:1,cam:[5,205,82,62,.7,.45],vista:'estacion5',solo:1,luz:/Sensor de nivel/,nombre:'Sensor de nivel',pag:331,
  planta:['H20261016-1783','16 oct 2026. El microgránulo se pegaba al sensor. Se limpió y volvió a bajar.'],ir:'probar'},
 {id:'frenada',...seguro},
 {t:'Límpiala por completo',d:'Desmonta la estación. Limpia el disco y todas las correderas. Si el acople del engranaje se soltó, vuelve a acoplarlo.',cam:[5,182,50,72,3.4,.8],vista:'dosis',luz:/Disco dosificador|Correderas$/,nombre:'Disco y correderas',pag:331},
 {t:'Dale holgura al disco',d:'Entre el disco y su anillo va el grueso de una corredera más 0,05 mm. Si el polvo es pegajoso, dale 0,1. Mide en varios puntos y repite cinco veces.',cam:[5,182,48,72,3.4,.45],vista:'dosis',luz:/^5\|gates\|Correderas|Anillo base/,nombre:'Correderas y anillo',pag:417},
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
 {t:'¿De qué parada es la alarma?',d:'195 es la parada 10. 196 es la parada 11. De la 100 a la 144 la alarma trae fila y hueco: 2/7 es fila 2, hueco 7.',cam:[10.5,105,30,75,2.6,.5],luz:/^1[01]\|lift\|(Árboles|Bloque)/,velo:/Desvío|Canaleta|Tapa ranurada/,nombre:'Expulsores',pag:324,
  opciones:[['195 o 196','Se trabó y protegió','seguro'],['De 100 a 144','Un cilindro no llegó','cilindro']]},
 {id:'cilindro',...seguro},
 {t:'Mueve el cilindro a mano',d:'Sin aire, debe correr suave. Si está duro o partido, se cambia. Mira que su manguera esté puesta y sin fuga.',cam:[10,105,5,55,2.6,.3],vista:'cilindros',luz:/Regleta de cilindros/,nombre:'Cilindros',pag:324,planta:['H20261124-2553','24 nov 2026. El expulsor 2/7 tenía partido el pin del cilindro. Se cambió.'],ir:'sensor'},
 {id:'seguro',...seguro},
 {t:'Limpia los pasadores',d:'Mira cuál está pegado, límpialo y comprueba que suba y baje libre.',cam:[10.5,105,25,60,2.6,.45],luz:/^1[01]\|lift\|(Árboles|Bloque)/,velo:/Desvío|Canaleta|Tapa ranurada/,nombre:'Pasadores expulsores',pag:324,pag2:325,planta:['H20261212-2993','12 dic 2026. Se lubricó, se restableció y quedó trabajando.']},
 {id:'sensor',t:'Si se mueve bien, revisa el sensor',d:'Mira que esté enchufado, bien puesto y con el cable sano. Si falla, se cambia.',cam:[10,105,5,55,2.6,.3],vista:'cilindros',luz:/Sensores inductivos/,nombre:'Sensores',pag:324},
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

{id:'nocuadra',salta:'cuadrar/9',est:5,t:'El disco no cuadra al montar',s:'Los pasadores no caen o algo choca',alarmas:[],pasos:[]},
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

// ---- Montar y desmontar
// saca / mete: piezas que salen o entran en ese paso. Lo que ya salió queda guardado solo.
const PARTES={pasador:/Pasador de extracción/,mandos:/Perno de bloqueo/,
 ...Object.fromEntries([1,2,3,4,5].map(i=>['b'+i,new RegExp('^5\\|press\\|(Compresión|Campana de compresión|Peine de alojamiento|Portapunzones con resortes|Mirilla|Tornillo de ajuste de compresión) '+i)])),
 traspaso:/^5\|press\|(Traspaso|Campana de traspaso|Placa de apoyo|Peine de alojamiento 0)/,
 tubo:/^5\|\|(Tubo de caída|Sensor de nivel)/,eje:/Tornillo de transporte/,tolva:/^5\|\|(Depósito de polvo|Collar)/,
 guia:/Guía de punzones|Tapas de columna/,cubierta:/Cubierta del disco/,anillo:/Anillo de polvo|Producto en anillo/,
 junta:/Anillo de junta/,chapas:/Chapas de protección/,disco:/Disco dosificador$|Anillo de cubierta|Ranura del disco/,discoArriba:/Disco dosificador, arriba/,correderas:/\|gates?0?\|/,apoyo:/Anillo de apoyo/,
 ...Object.fromEntries([...Array(12)].flatMap((_,i)=>[['i'+(i+1),new RegExp('^'+(i+1)+'\\|lower\\|')],['s'+(i+1),new RegExp('^'+(i+1)+'\\|upper\\|')]]))}
const bloques=['b1','b2','b3','b4','b5'],DOSIFICADOR=['mandos',...bloques,'traspaso','tubo','eje','tolva','guia','cubierta','anillo','junta','chapas','discoArriba','disco','correderas']
const SEGMENTOS=[...Array(12)].flatMap((_,i)=>['i'+(i+1),'s'+(i+1)])
// De abajo hacia arriba: pieza, cuánto se separa y dónde va el número (radio; 0 = encima de la pieza).
const CAPAS=[[/Anillo de apoyo/,0,72],[/^5\|gate/,22,75],[/Disco dosificador$|Anillo de cubierta|Ranura del disco/,46,75],[/Tornillo del disco/,66,38],[/Guía de punzones|Tapas de columna/,62,66],[/Pasador de extracción/,152,0]]
const PARTES_DE={capas:0,inicio:1,correa:1,baja:2,cerrar:3,probar5:4}
const PARTE=['Conocerlo','Preparar','Cuadrar el disco','Cerrar','Probar']
function armar(pasos,sueltas=[]){
 const f=new Set(sueltas),re=a=>a.map(k=>PARTES[k])
 let parte,flojos=0
 return pasos.map(p=>{
  if(p.id&&PARTES_DE[p.id]!=null)parte=PARTES_DE[p.id]
  if(p.mete?.includes('disco'))flojos=1
  if(p.tornillos==='aprietan')flojos=2
  for(const k of p.ya||[])f.add(k)
  for(const k of p.mete||[])f.delete(k)
  const q={vista:'montaje',fijo:0,...p,fuera:re([...f,...p.oculta||[]].filter(k=>!p.deja?.includes(k)))}
  if(parte!=null)q.parte=[parte+1,PARTE.length,PARTE[parte]]
  if(!q.tornillos&&flojos&&!f.has('disco')&&f.has('discoArriba'))q.tornillos=flojos>1?'puestos':'flojos'
  if(p.hasta!=null||p.conecta&&!p.mete)delete q.fijo
  if(p.saca)q.saca=re(p.saca);if(p.mete)q.mete=re(p.mete)
  for(const k of p.saca||[])f.add(k)
  return q
 })
}
const arriba=[5,182,118,140,.75,.55],disco=[5,182,58,104,.75,.62]
const quieta={...seguro,t:'Máquina quieta y asegurada',d:'Vas a meter las manos. Párala, desconéctala y asegúrala para que nadie la mueva.'}

export const montajes=[
{id:'desmontar',t:'Desmontar el dosificador',s:'De la tolva a las correderas, pieza por pieza',
 pasos:armar([
 {t:'Vacía la tolva',conecta:1,d:'Pon un recipiente debajo. Mantén pulsado «Aliment. prod. manual» hasta que no salga polvo. Luego apaga «Depósito producto 1».',cam:[5,184,235,155,.75,.2],luz:/^5\|\|Depósito|Tornillo de transporte/,nombre:'Tolva de polvo',pag:404},
 seguro,
 {t:'Marca antes de soltar',d:'Con marcador, numera los bloques del 1 al 5. Toma una foto de cómo está todo. Al montar te ahorra adivinar.',cam:arriba,luz:/Portapunzones|Mirilla/,nombre:'Bloques 1 a 5',nota:'Consejo de esta guía. El manual no lo pide.',pag:374},
 {t:'Quita los seis mandos',d:'Son los que se aprietan con la mano. Cada uno lleva su arandela: guárdala.',saca:['mandos'],cam:arriba,nombre:'6 mandos con arandela',pag:397},
 {t:'Saca los cinco bloques',d:'Aquí salen los pines: cada bloque trae sus pistones. Jálalo derecho hacia arriba, sin ladearlo.',saca:bloques,cam:arriba,nombre:'5 bloques de pistones',nota:'Si los bloques 3 y 4 tienen manguera de aire, desconéctala primero. No los metas en líquido.',pag:397,pag2:374},
 {t:'Saca el bloque de traspaso',d:'Es el sexto, el que pasa el polvo a la cápsula. Sale hacia arriba. Después saca su base.',saca:['traspaso'],cam:arriba,nombre:'Bloque de traspaso',pag:401},
 {t:'Saca el tubo y el sensor',d:'Quita el tubo por donde baja el polvo y el sensor que mide el nivel.',saca:['tubo'],cam:arriba,nombre:'Tubo y sensor',pag:403},
 {t:'Baja la tolva',d:'Suelta el eje de transporte de su seguro. Afloja las dos empuñaduras, gira la tolva y retírala junto con el eje.',saca:['tolva','eje'],cam:[5,184,235,165,.75,.2],luz:/^5\|\|Depósito|Tornillo de transporte/,nombre:'Tolva y eje',nota:'Antes, desenchufa sus sensores y quita la ventanilla: son 3 empuñaduras.',pag:405,pag2:404},
 {t:'Levanta el anillo guía',d:'Quita dos tornillos y las dos placas de presión. El anillo guía sale hacia arriba. Tiene los bujes por donde pasan los pistones.',saca:['guia'],cam:arriba,nombre:'Anillo guía',nota:'Mira los bujes ahora que está afuera. Si alguno está golpeado o gastado, se cambia.',pag:406,pag2:562},
 {t:'Quita la cubierta y el anillo',d:'La cubierta tiene dos tuercas. Aspira el polvo que quedó y saca el anillo de producto.',saca:['cubierta','anillo'],cam:arriba,nombre:'Cubierta y anillo',pag:406},
 {t:'Quita el separador',d:'Es el brazo que barre el polvo sobre el disco. Afloja su tornillo con tuerca y sácalo del eje.',hoja:407,corte:22,cam:disco,pag:407},
 {t:'Quita la junta y las chapas',d:'Primero la junta redonda del disco. Después salen las dos chapas hacia arriba.',saca:['junta','chapas'],cam:disco,nombre:'Junta y chapas',pag:408},
 {t:'El disco: la parte de arriba',haz:['Quita sus dos tornillos','Enrosca las dos empuñaduras de estrella','Levántala pareja'],d:'',saca:['discoArriba'],cam:disco,nombre:'Parte de arriba',nota:'El disco ajustable va en dos partes. Si el que tienen es fijo, sale entero con seis tornillos: pág. 410.',pag:409,pag2:410},
 {t:'El disco: la parte de abajo',haz:['Quita sus seis tornillos','Enrosca las dos empuñaduras de estrella','Levántala pareja'],d:'',saca:['disco'],cam:disco,nombre:'Parte de abajo',pag:409},
 {t:'Saca las seis correderas',d:'Cada una tiene dos tornillos, y son diferentes entre sí. No los mezcles.',saca:['correderas'],cam:disco,nombre:'6 correderas',pag:411,pag2:418},
 {t:'El anillo de apoyo: entre dos',seguro:1,d:'Pesa cerca de 20 kg y puede caerse. Sácalo solo si hace falta, siempre entre dos personas y con los segmentos ya desmontados.',ya:SEGMENTOS,saca:['apoyo'],cam:[5,182,62,120,.75,.6],nombre:'Anillo de apoyo · 20 kg',pag:412},
 {t:'Ya está desmontado',d:'Lava, seca y revisa las piezas. Cuando vayas a montar, te llevo al paso donde todo tiene que coincidir.',cam:disco,luz:/Brida/,opciones:[['Montar y cuadrar el disco','Los pasadores que deben caer','@cuadrar/1'],['Montar los segmentos','Las 12 estaciones','@torreta/1'],['Terminar por ahora','Volver al inicio','@']]}
 ])},

{id:'cuadrar',t:'Montar y cuadrar el disco',s:'Que los dos pasadores caigan solos',
 pasos:armar([
 {id:'capas',t:'Así va armado',parte:0,d:'De abajo hacia arriba. Desliza para armarlo.',haz:['Anillo de apoyo','Seis correderas','Disco, abajo','Seis tornillos','Anillo guía','Dos pasadores'],lista:'doble',deja:['disco','correderas','guia'],pasadores:1,tornillos:'flojos',ajuste:'capas',capas:CAPAS,numeros:CAPAS.map(([re,,b],i)=>[re,i+1,b]),cam:[5,182,146,186,.75,.3],pag:420},
 {id:'inicio',t:'¿Qué se desmontó?',d:'De eso depende por dónde empezar.',cam:disco,luz:/Brida/,opciones:[['Solo el dosificador','Se lavó o se cambió de formato','correderas'],['Rodamientos o correa','También se abrió el accionamiento','correa']]},
 {id:'correa',t:'Primero, la correa',d:'Si se soltó la correa o se cambiaron rodamientos, el giro del disco pudo correrse. Revisa la tensión antes de cuadrar arriba.',cam:[5,232,-60,105,3.6,.2],vista:'motor5',luz:/correa dentada|polea tensora/,nombre:'Correa del disco',tabla:['Tensión de las dos correas',[['Pág. 558','90 ± 5 Hz'],['Pág. 559','154 ± 5 Hz']]],planta:['H20261208-2897','8 dic 2026. Destensaron la correa para volver a ubicar los tiempos.'],pag:558,pag2:559},
 {id:'cero',t:'El cero no es para probar',seguro:1,d:'Después de cambiar correas o de una reparación grande puede hacer falta poner a cero el motor. Lo hace solo personal formado: si queda mal, las piezas chocan.',cam:[0,215,330,300,8.25,.22,-105],vista:'panel',luz:/Panel de operador/,nombre:'Pantalla y mando',pag:260,pag2:261},
 {id:'apoyo',t:'El anillo de apoyo a su altura',haz:['Bájenlo entre dos: pesa cerca de 20 kg','Mide contra el disco: el grueso de la corredera más 0,05 mm','Da un ciclo lento y mide otra vez: 5 veces'],seguro:1,d:'Si salió, vuelve a entrar entre dos: pesa cerca de 20 kg. Entre el disco y el anillo debe quedar el grueso de la corredera más 0,05 mm.',mete:['apoyo'],cam:[5,182,62,120,.75,.6],nombre:'Anillo de apoyo · 20 kg',nota:'Mide en varios puntos. Se ajusta con las patas del anillo.',pag:417,pag2:415},
 {id:'correderas',t:'Pon las seis correderas',haz:['Busca el lugar de cada una','Asiéntala sin forzar','Ponle sus dos tornillos: son diferentes'],d:'Cada una lleva dos tornillos diferentes. Si no entra, no la fuerces: está en otro lugar o al revés.',mete:['correderas'],cam:disco,nombre:'6 correderas',nota:'Si también salieron los segmentos, móntalos ahora, antes del disco.',pag:418,pag2:379},
 {t:'La parte de abajo, con tornillos flojos',haz:['Baja la parte de abajo, bien plana. Su ranura, a 90° de las dos roscas del centro','Coloca los seis tornillos','Déjalos flojos: no aprietes'],sync:[2.2,2.8,2.4],tornillos:'entran',luces:[/Disco dosificador$/,/Tornillo del disco/,/Tornillo del disco/],luz:/Disco dosificador$|Anillo de cubierta/,ancla:/Disco dosificador$/,nombres:['Parte de abajo','6 tornillos','Flojos'],d:'Ponlo bien plano. Coloca los seis tornillos, pero no los aprietes. Si los aprietas ahora, los pasadores no van a caer.',mete:['disco'],cam:disco,nombre:'Disco: 6 tornillos flojos',nota:'Sin la parte de arriba todavía. Si el disco es fijo, va entero: pág. 419.',pag:421,pag2:419},
 {t:'Pon el anillo guía',haz:['Bájalo por las dos columnas, con sus pasadores hacia arriba','Mete las dos placas de presión','Aprieta sus dos tornillos'],d:'Los pasadores del anillo miran hacia arriba. Mete las dos placas de presión y aprieta sus dos tornillos.',mete:['guia'],cam:arriba,nombre:'Anillo guía',pag:420},
 {id:'baja',t:'Busca la posición: abajo del todo',haz:['Avanza en marcha paso a paso','Cuando el anillo llegue abajo del todo, para'],sync:[2.9,3.6],flecha:'baja',nombres:['Va bajando','Abajo: para aquí'],conecta:1,hasta:.3,d:'Avanza en marcha paso a paso y mira el anillo guía. Cuando llegue a su punto más bajo, para. Esa es la posición.',cam:arriba,luz:/Guía de punzones/,nombre:'Anillo guía',nota:'La señal es este anillo, no el expulsor de la salida. Los pasadores todavía no van puestos.',pag:420},
 {...quieta,fijo:.3},
 {id:'pasadores',t:'Gira solo el disco',haz:['Mete los dos pasadores','Gira el disco a mano, muy poco','Si cuadra, caen solos'],corteP:1,flecha:'giro',d:'Mete los dos pasadores. Mueve el disco con la mano, muy poco, a un lado y al otro. Cuando cuadra, los dos caen por su propio peso.',pasadores:1,ajuste:'disco',fijo:.3,cam:[5,182,72,88,.75,.62],luz:/Pasador de extracción/,velo:/Guía de punzones/,nombre:'Pasadores',nota:'No muevas la máquina para buscarlos y no les des golpes.',pag:420},
 {id:'caen',t:'¿Cayeron los dos?',corteP:1,d:'Tienen que entrar solos hasta el fondo, sin empujarlos.',velo:/Guía de punzones/,pasadores:1,fijo:.3,cam:[5,182,72,88,.75,.62],luz:/Pasador de extracción/,opciones:[['Sí, los dos solos','Seguir y apretar','aprieta'],['No caen','Buscar la causa','nocaen']]},
 {id:'nocaen',t:'¿Qué pasa?',d:'No lo fuerces. Mira cuál se parece.',velo:/Guía de punzones/,pasadores:'arriba',fijo:.3,cam:[5,182,72,88,.75,.62],luz:/Pasador de extracción/,opciones:[['El disco no gira','Está duro con la mano','duro'],['Cae uno solo','El otro queda arriba','uno'],['El anillo no está abajo','O la máquina se movió','bajar'],['El disco llega al tope','Gira, pero le falta','tope']]},
 {id:'duro',t:'Afloja los seis tornillos',d:'Si uno solo está apretado, el disco no se acomoda. Déjalos sueltos, pero puestos. Limpia el polvo debajo del disco.',fijo:.3,cam:disco,luz:/Disco dosificador$/,nombre:'Disco dosificador',pag:419,ir:'pasadores'},
 {id:'uno',t:'Que sean los del tamaño correcto',d:'Hay un juego de dos pasadores para cada tamaño de cápsula. Revisa también que el disco esté plano y que los huecos y los bujes estén limpios.',fijo:.3,velo:/Guía de punzones/,pasadores:'uno',cam:[5,182,72,88,.75,.62],luz:/Pasador de extracción/,ancla:/extracción 2/,nombre:'Este no baja',nota:'En planta estaba montado el tamaño 2 (31 dic 2026): pasadores 8-104-233-815. El catálogo trae otro juego para cada tamaño.',pag:562,ir:'pasadores'},
 {id:'bajar',t:'Saca los pasadores y vuelve a bajar',haz:['Saca los dos pasadores: con ellos puestos no se mueve la máquina','Quita tus manos','Busca otra vez el punto más bajo'],flecha:'baja',seguro:1,d:'Nunca muevas la máquina con los pasadores puestos: se doblan o dañan los bujes. Sácalos, quita tus manos y busca otra vez el punto más bajo.',fijo:.3,cam:arriba,luz:/Guía de punzones/,nombre:'Anillo guía',nota:'Si la mueves con los pasadores adentro, se doblan o dañan los bujes.',pag:420,ir:'baja'},
 {id:'tope',t:'El problema está abajo',d:'Si los tornillos llegan al final y aún falta, el disco está bien: lo que quedó corrido es su accionamiento. Detente y revísalo con el técnico antes de seguir.',vista:'motor5',cam:[5,232,-60,105,3.6,.2],luz:/correa dentada|polea tensora/,nombre:'Correa del disco',nota:'Es una deducción, el manual no lo dice. Encaja con lo del 8 de diciembre: destensaron la correa para ubicar los tiempos.',pag:558,ir:'correa'},
 {id:'aprieta',t:'Aprieta sin que se mueva',haz:['Deja los dos pasadores adentro','Aprieta de a poco, del 1 al 6','Prueba: deben subir y bajar libres'],sync:[1.8,4,3],tornillos:'aprietan',luces:[/Pasador de/,/Tornillo del disco/,/Pasador de/],nombres:['Pasadores adentro','','Suben y bajan libres'],ancla:/Pasador de extracción 1/,numeros:[1,2,3,4,5,6].map(i=>[new RegExp('Tornillo del disco '+i),i,0]),d:'Con los dos pasadores adentro, aprieta los seis tornillos. Hazlo cruzado y de a poco. Los pasadores deben seguir moviéndose libres.',pasadores:'puestos',fijo:.3,cam:[5,182,72,88,.75,.62],luz:/Pasador de extracción|Disco dosificador$/,velo:/Guía de punzones/,nombre:'6 tornillos',nota:'Apretar cruzado es consejo de esta guía. Si un pasador se atranca, afloja y repite.',pag:420},
 {t:'Saca los dos pasadores',haz:['Sácalos derecho hacia arriba','Cuéntalos: dos'],seguro:1,d:'Cuéntalos: dos. Si dejas uno adentro y la máquina se mueve, daña los bujes, los pistones y el disco.',saca:['pasador'],pasadores:'puestos',fijo:.3,cam:[5,182,80,98,.75,.55],nombre:'Fuera los 2',nota:'Si dejas uno adentro y la máquina se mueve, daña los bujes, los pistones y el disco.',pag:420},
 {id:'cerrar',t:'Quita otra vez el anillo guía',haz:['Quita sus dos tornillos','Saca las dos placas','Levanta el anillo'],d:'Ya cumplió. Quita sus dos tornillos, las placas y el anillo. Hay que ponerle encima lo demás.',saca:['guia'],cam:arriba,nombre:'Anillo guía',pag:422},
 {t:'La parte de arriba del disco',conecta:1,haz:['Métela en la ranura y en sus espigas','Súbela con «Disco dosificador +» hasta ver una ranura entre las dos partes','Para, asegura y aprieta sus dos tornillos'],d:'',mete:['discoArriba'],sync:[2.4,3,2],ranura:1,luces:[/dosificador, arriba/,/dosificador, arriba/,/dosificador, arriba/],nombres:['Parte de arriba','Que se vea la ranura','2 tornillos'],cam:[5,182,56,84,.75,.2],nota:'Si las dos partes quedan pegadas, los tornillos se aflojan y se daña la máquina.',pag:423},
 {t:'Chapas y junta',haz:['Empuja las dos chapas hacia abajo','Mete la junta redonda en su ranura','Si está mordida, cámbiala'],d:'Las dos chapas entran empujando hacia abajo. Después va la junta redonda en su ranura. Si está mordida, cámbiala.',mete:['chapas','junta'],cam:disco,nombre:'Chapas y junta',pag:424},
 {t:'Separador a 0,05 mm',haz:['Mételo en el eje hasta el tope','Pasa la galga de 0,05 mm en varios puntos','Aprieta. Nunca menos: rozaría el disco'],d:'Mételo en el eje hasta el tope. Pasa la galga de 0,05 mm en varios puntos y aprieta. Nunca menos: rozaría el disco.',hoja:426,corte:22,cam:disco,pag:426,pag2:425},
 {t:'Anillo, cubierta y guía',haz:['El anillo','La cubierta, con dos tuercas','El anillo guía, con dos placas y dos tornillos'],d:'Van en ese orden. La cubierta lleva dos tuercas. El anillo guía, sus dos placas y sus dos tornillos.',mete:['anillo','cubierta','guia'],cam:arriba,nombre:'Se cierra',pag:427},
 {t:'Tubo, sensor y tolva',haz:['Pon el tubo y el sensor','Mete el eje en la tolva y engánchalo en su seguro','Aprieta las dos empuñaduras'],d:'El eje de transporte entra en la tolva y se engancha en su seguro. Aprieta las dos empuñaduras.',mete:['tubo','tolva','eje'],cam:[5,184,215,185,.75,.25],nombre:'Tolva',pag:428},
 {t:'El bloque de traspaso',d:'Primero la base en sus guías. Después el bloque.',mete:['traspaso'],cam:arriba,nombre:'Bloque de traspaso',pag:432},
 {t:'Los cinco bloques de pistones',haz:['Cada bloque en su número','Que entren derechos','Pon los seis mandos'],nota:'Si los bloques 3 y 4 llevan aire, conéctalo.',d:'Cada uno en su número. Deben entrar derechos. Luego van los seis mandos. Si 3 y 4 llevan aire, conéctalo.',mete:[...bloques,'mandos'],cam:arriba,nombre:'5 bloques y 6 mandos',pag:435},
 {...probar(5,[5,182,80,122,3.4,.5]),id:'probar5',t:'Un ciclo muy despacio',pag:435,pag2:102},
 {t:'La altura del disco es la dosis',haz:['Busca la altura para tu dosis','Ajústala en la pantalla con + y −'],d:'',oculta:['mandos',...bloques,'traspaso','tubo','eje','tolva','guia','cubierta','anillo','junta','chapas'],ajuste:'altura',cam:[5,182,56,84,.75,.2],luz:/Disco dosificador, arriba/,nombre:'Altura',tabla:['Tamaño 2 ajustable: ml de polvo y altura en mm',[['0,30 ml','16,0'],['0,33 ml','17,4'],['0,35 ml','18,3'],['0,37 ml','19,2']]],nota:'Está en Receta, GKF, Llenado 5, Disco dosificador.',pag:446,pag2:447},
 {t:'Altura de los pistones',d:'El primero va a media altura del disco y el último casi a ras. Es un punto de partida: después mandan los pesos.',cam:arriba,luz:/Compresión \d$|Tornillo de ajuste de comp/,nombre:'Pistones 1 a 5',tabla:['Ejemplo: disco de 16,5 mm. Escala en mm',[['1','8'],['2','9–10'],['3','11–12'],['4','13–14'],['5','15,5–16,5']]],pag:440,pag2:441},
 {t:'¿Quedó girando suave?',d:'Si algo roza o suena, para. No lo compenses con velocidad.',cam:arriba,luz:/Disco dosificador$/,opciones:[['Sí, anotarlo','Reporte de turno','@reporte'],['Se oye un golpe','Se perdieron los tiempos','@tiempos/1'],['Hay que cuadrar otra vez','Volver a destapar','@desmontar/1']]}
 ],DOSIFICADOR)},

{id:'torreta',t:'Montar los segmentos',s:'La torreta: 12 abajo y 12 arriba',
 pasos:armar([
 seguro,
 {t:'¿Ya están las correderas?',d:'El anillo de apoyo y las correderas del dosificador van antes que los segmentos. Con ellos puestos, el anillo no entra.',cam:[0,0,30,190,7.4,.95],luz:/Anillo de apoyo|\|gates?/,nombre:'Dosificador',pag:377,pag2:415},
 {t:'La parte de abajo',haz:['Elige una estación libre y limpia el asiento','Mete la pieza hacia el centro','Aprieta su tornillo'],d:'Elige una estación libre. Limpia el asiento, mete la pieza hacia el centro y aprieta su tornillo.',mete:['i9'],cam:[9,95,40,48,.6,.75],nombre:'Segmento inferior',nota:'Lleva un solo tornillo, que no se sale de la pieza.',pag:381},
 {t:'Ahora, la parte de arriba',haz:['Bájala derecha sobre la otra','Aprieta su tornillo','Revisa: las dos del mismo tamaño de cápsula'],d:'Bájala derecha sobre la otra y aprieta su tornillo. Las dos deben ser del mismo tamaño de cápsula.',mete:['s9'],cam:[9,95,40,48,.6,.75],nombre:'Segmento superior',pag:381},
 {t:'Repite hasta completar 12',haz:['Avanza paso a paso hasta otra estación libre','Para y asegura','Monta el otro par'],conecta:1,d:'Avanza en marcha paso a paso hasta tener libre la siguiente estación. Para, asegura y monta el otro par.',mete:SEGMENTOS.filter(k=>!/^[is]9$/.test(k)),cam:[0,0,30,150,7.4,.95],nombre:'12 pares',pag:381},
 {t:'Mira que los huecos coincidan',d:'Arriba y abajo deben quedar en línea. Si la parte de arriba está corrida, las cápsulas salen deformadas.',cam:[9,100,42,34,.4,1],luz:/^9\|(upper|lower)\|Seg/,nombre:'Huecos en línea',pag:298},
 {...probar(9,[0,0,30,165,7.4,.95]),t:'Una vuelta completa, despacio'},
 {t:'Los segmentos quedaron',d:'Lo que sigue en el dosificador es el disco.',cam:[0,0,30,165,7.4,.95],luz:/\|upper\|Seg/,opciones:[['Montar y cuadrar el disco','Los pasadores que deben caer','@cuadrar/7'],['Terminar por ahora','Volver al inicio','@']]}
 ],[...DOSIFICADOR.filter(k=>k!=='correderas'),...SEGMENTOS])}
]
