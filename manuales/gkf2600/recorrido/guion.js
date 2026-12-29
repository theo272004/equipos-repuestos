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
