// Registro de inspecciones de planta pasadas a limpio.
//
// Aqui quedan escritos los reportes de inspeccion que se hacen en papel o se
// pasan por el grupo, para que la pagina los muestre siempre: en la vista
// "Inspecciones" y dentro de la ficha de cada equipo (pestana Repuestos y
// mantenimiento). A diferencia de las que se anotan con el boton "Nueva
// inspeccion" —que viven en el navegador y en la nube—, estas viajan con el
// repositorio, asi que las ve cualquiera que abra el sitio, aunque entre por
// primera vez o desde otro celular.
//
// Como anotar una nueva:
//   - "id"       identificador estable, no se repite ni se cambia nunca:
//                insp-AAAAMMDD-<codigo de equipo>-<asunto en pocas palabras>
//   - "eq"       codigo interno del equipo, tal como esta en assets/equipos.js
//   - "fecha"    AAAA-MM-DD (la del reporte)
//   - "tipo"     rutina | parada | correctiva | arranque
//   - "quien"    quien reviso; vacio si el reporte no lo dice
//   - "revisado" que se miro
//   - "hallazgos" que se encontro y que se hizo
//   - "piezas"   solo lo que queda PENDIENTE de cambiar (sale marcado en la
//                tabla de repuestos del equipo hasta que se registre el cambio):
//                { cod, d, q, urgencia: alta | media | baja }
//   - "estado"   "abierta" si queda trabajo pendiente, "cerrada" si no
//
window.INSPECCIONES_REGISTRO = [
  {
    "id": "insp-20261229-17333005-conector-tolva",
    "eq": "17333005",
    "fecha": "2026-12-29",
    "tipo": "rutina",
    "quien": "",
    "revisado": "Estación de dosificación (posición 5): fotos del recinto tomadas a través de las puertas.",
    "hallazgos": "En la foto se ve un cable gris con conector metálico colgando sin conectar junto a la tolva. No se sabe todavía de qué es ni si va siempre suelto. No se intervino la máquina. Referencia: el manual (pág. 331) indica que la alarma 294 sale cuando el sensor de nivel de producto está desenchufado o dañado, y que se corrige enchufándolo.",
    "piezas": [
      {
        "cod": "",
        "d": "Conector suelto junto a la tolva: identificar a qué sensor o equipo pertenece. Si es el del nivel de producto, enchufarlo con la máquina asegurada; si es de una opción que no se usa, rotularlo y sujetarlo",
        "q": "1",
        "urgencia": "media",
        "tipo": "mecanica"
      }
    ],
    "fotos": [
      {
        "data": "assets/gkf2600/fotos/dosificacion.jpg",
        "nombre": "Conector suelto, a la derecha de la tolva",
        "fecha": "2026-12-29"
      }
    ],
    "estado": "abierta",
    "fracttal": {
      "estado": "pendiente",
      "ot": "",
      "fechaLegalizado": ""
    },
    "createdAt": "2026-12-30T01:40:00.000Z"
  },
  {
    "id": "insp-20261229-17333005-pantalla-hmi",
    "eq": "17333005",
    "fecha": "2026-12-29",
    "tipo": "correctiva",
    "quien": "",
    "revisado": "Pantalla HMI (panel de mando), PC industrial VPB40.3 y alarma 78.",
    "hallazgos": "La pantalla de mando quedó en blanco de forma progresiva y no permitía operar. Se conectó un monitor externo a la salida XDVI del PC industrial, con los cables XVID (negro) y XSER (violeta) de la pantalla desconectados, y apareció el programa de la máquina: el PC funciona y la falla está en la pantalla o en su cable. Luego salió la alarma 78, «Error de datos en PLC (sesión finalizada sin SAI)», y el equipo no se movía. Se restableció con un apagado y encendido completos desde el interruptor principal, sin necesidad de reconectar el cable XSER. Queda con monitor provisional. Reporte con fotos en la pestaña Documentos.",
    "piezas": [
      {
        "cod": "",
        "d": "Pantalla HMI Bosch Rexroth VDP40.3ALN-D1-NN-NN-01 (R-911-173-921): revisión electrónica, y cambio si no se puede reparar. Comparar la referencia con la placa trasera antes de pedir",
        "q": "1",
        "urgencia": "alta"
      },
      {
        "cod": "",
        "d": "SAI Bosch Rexroth VAU01.1U (R-911-171-024): revisar cable USB y acumulador",
        "q": "1",
        "urgencia": "media",
        "tipo": "mecanica"
      },
      {
        "cod": "",
        "d": "Fijar el monitor provisional y sus cables, y dejar identificados los cables XVID y XSER de la pantalla, que quedan desconectados",
        "q": "1",
        "urgencia": "media",
        "tipo": "mecanica"
      },
      {
        "cod": "",
        "d": "Validar parada de emergencia, puertas, marcha a pasos, receta y contadores, y avisar a Calidad",
        "q": "1",
        "urgencia": "alta",
        "tipo": "mecanica"
      }
    ],
    "fotos": [
      {
        "data": "manuales/gkf2600/reportes/2026-12-29-pantalla-blanca.jpg",
        "nombre": "Pantalla original en blanco",
        "fecha": "2026-12-29"
      },
      {
        "data": "manuales/gkf2600/reportes/2026-12-29-monitor-alarma-78.jpg",
        "nombre": "Monitor externo con la alarma 78",
        "fecha": "2026-12-29"
      }
    ],
    "estado": "abierta",
    "fracttal": {
      "estado": "pendiente",
      "ot": "",
      "fechaLegalizado": ""
    },
    "createdAt": "2026-12-29T20:45:00.000Z"
  },
  // Bosch GKF 2600: pasadas a limpio desde los reportes de turno; cada una cita su identificador.
  {
    id: "insp-20261203-17333005-botadores",
    eq: "17333005",
    fecha: "2026-12-03",
    tipo: "correctiva",
    quien: "Bladimir",
    revisado: "Estación de rechazo (posición 7): botadores de cápsulas no conformes. Estación de limpieza (posición 12): pines de soplado. Tomacorrientes del equipo.",
    hallazgos: "Los botadores de cápsulas no conformes estaban doblados: se reemplazaron los más deteriorados y se enderezaron los demás. En las pruebas algunos seguían rozando las estaciones después de subir y se ajustaron para reducir el roce. En otro llamado se cambiaron 8 pines de soplado y se recuperaron los faltantes. Un tomacorriente tenía falso contacto y se ajustaron las conexiones. Reportes H20261203-2811, H20261203-2806 y H20261203-2810.",
    piezas: [
      { cod: "724002271", d: "Estación de rechazo: seguimiento al roce de los botadores. Si vuelve, cambiar el estribo (Bosch 8-104-308-177)", q: "1", urgencia: "alta" }
    ],
    fotos: [],
    estado: "abierta",
    createdAt: "2026-12-03T12:00:00.000Z"
  },
  {
    id: "insp-20261124-17333005-expulsor-2-7",
    eq: "17333005",
    fecha: "2026-11-24",
    tipo: "correctiva",
    quien: "Lucho",
    revisado: "Expulsor 2/7, estación de expulsión de cápsulas conformes.",
    hallazgos: "El pin del cilindro del expulsor 2/7 estaba partido. Se reemplazó y quedó operativo. Reporte H20261124-2553.",
    piezas: [],
    fotos: [],
    estado: "cerrada",
    createdAt: "2026-11-24T12:00:00.000Z"
  },
  {
    id: "insp-20261106-17333005-expulsor-1-1",
    eq: "17333005",
    fecha: "2026-11-06",
    tipo: "correctiva",
    quien: "Lucho",
    revisado: "Estación 10 de expulsión, por alarma de sobrecarga.",
    hallazgos: "El cilindro 1/1 estaba dañado. Se reemplazó, se armó de nuevo y se alinearon 2 estaciones. Quedó operativo. En el turno siguiente hubo llamados por expulsores y palpadores de cápsulas, también corregidos (90 min). Reportes H20261106-2215 y H20261106-2221.",
    piezas: [],
    fotos: [],
    estado: "cerrada",
    createdAt: "2026-11-06T12:00:00.000Z"
  },
  {
    id: "insp-20261012-17333005-slitget",
    eq: "17333005",
    fecha: "2026-10-12",
    tipo: "correctiva",
    quien: "Alexander Algarín",
    revisado: "Dosificación: tornillo de sujeción del slitget. Expulsión: pin doblado.",
    hallazgos: "Se extrajo el tornillo partido que sujeta el slitget y se cambió el pin de expulsión doblado. Se entregó al turno siguiente para montar. Reporte H20261012-1615.",
    piezas: [],
    fotos: [],
    estado: "cerrada",
    createdAt: "2026-10-12T12:00:00.000Z"
  },
  {
    id: "insp-20261009-17333005-raspador",
    eq: "17333005",
    fecha: "2026-10-09",
    tipo: "correctiva",
    quien: "Yesid Anaya",
    revisado: "Estación de polvo: raspador y alineación de los discos dosificadores.",
    hallazgos: "Los pines tenían fricción al entrar en el disco. De día se ajustó el raspador y se alinearon los discos. De noche el raspador estaba doblado y seguía golpeando después de alinearlo. Quedó pendiente. No hay un reporte posterior que lo cierre. Reportes H20261009-1558 y H20261009-1578.",
    piezas: [
      { cod: "7240022312", d: "Dosificación: confirmar que el raspador quedó alineado y, si sigue doblado, cambiarlo. Hay un soporte de raspador comprado en agosto (OC 239347)", q: "1", urgencia: "media" }
    ],
    fotos: [],
    estado: "abierta",
    createdAt: "2026-10-09T12:00:00.000Z"
  },
  {
    id: "insp-20261005-17333005-manifold",
    eq: "17333005",
    fecha: "2026-10-05",
    tipo: "correctiva",
    quien: "Alexander Algarín",
    revisado: "Manifold del bloque 2, bases de los bloques orientadores de cápsulas y magazines.",
    hallazgos: "Se cambió el manifold del bloque 2 y las bases de los bloques orientadores y magazines. Se centraron y alinearon los elementos, se probó y se entregó a producción. Reporte H20261005-1490.",
    piezas: [],
    fotos: [],
    estado: "cerrada",
    createdAt: "2026-10-05T12:00:00.000Z"
  },
  {
    id: "insp-20261001-17333005-cableado",
    eq: "17333005",
    fecha: "2026-10-01",
    tipo: "correctiva",
    quien: "Lucho",
    revisado: "Cable multipar de 24 hilos y alimentación de 24 V de la pantalla HMI.",
    hallazgos: "Se cambió el cable multipar de 24 hilos, marcando cada hilo para conectarlo en su sitio. También se cambió el cable de 24 V de la HMI, desde la pantalla hasta el tablero principal del cuarto técnico. En el turno siguiente el equipo trabajó sin novedad. Reportes H20261001-1415 y H20261001-1426.",
    piezas: [],
    fotos: [],
    estado: "cerrada",
    createdAt: "2026-10-01T12:00:00.000Z"
  },
  {
    id: "insp-20260906-17333005-motor-dosificacion",
    eq: "17333005",
    fecha: "2026-09-06",
    tipo: "correctiva",
    quien: "Alexander Algarín",
    revisado: "Motor y reductor de la estación de dosificación.",
    hallazgos: "Se cambiaron el motor y el reductor de la estación de dosificación. Se ajustaron los tiempos mecánicos y electrónicos, se probó y se entregó el equipo. Reporte H20260906-0842.",
    piezas: [],
    fotos: [],
    estado: "cerrada",
    createdAt: "2026-09-06T12:00:00.000Z"
  },
  {
    id: "insp-20260818-17333005-portatapa",
    eq: "17333005",
    fecha: "2026-08-18",
    tipo: "correctiva",
    quien: "Jhon",
    revisado: "Base portatapa de los segmentos.",
    hallazgos: "La base portatapa de los segmentos estaba doblada y se cambió. Equipo operativo. Reporte H20260818-0413.",
    piezas: [],
    fotos: [],
    estado: "cerrada",
    createdAt: "2026-08-18T12:00:00.000Z"
  },
  {
    id: "insp-20260810-17333005-expulsor-1-2",
    eq: "17333005",
    fecha: "2026-08-10",
    tipo: "correctiva",
    quien: "",
    revisado: "Expulsor 1/2 y alarma de sobrecarga de la estación 10.",
    hallazgos: "Un cilindro estaba en mal estado: se reemplazó. Se fijó con Loctite el conector del sensor de expulsión y se aisló la conexión, que fallaba de forma repetida. Reporte H20260810-0234.",
    piezas: [],
    fotos: [],
    estado: "cerrada",
    createdAt: "2026-08-10T12:00:00.000Z"
  },
  {
    id: "insp-20260807-17333005-mangueras",
    eq: "17333005",
    fecha: "2026-08-07",
    tipo: "correctiva",
    quien: "",
    revisado: "Bloque de cierre y mangueras del sistema de limpieza.",
    hallazgos: "Se ajustó el bloque de cierre porque rechazaba cápsulas en buen estado. Las mangueras del sistema de limpieza estaban en mal estado. Reporte H20260808-0175.",
    piezas: [
      { cod: "724002342", d: "Sistema de limpieza: cambiar las mangueras en mal estado. Hay 8 mangueras de aspiración 38×1,5 pedidas (OC 240607), sin recibir al 25 de noviembre; confirmar que son esas", q: "8", urgencia: "media" }
    ],
    fotos: [],
    estado: "abierta",
    createdAt: "2026-08-07T12:00:00.000Z"
  },
  {
    id: "insp-20261124-blister8-formado-avance",
    eq: "Blíster 8",
    fecha: "2026-11-24",
    tipo: "parada",
    quien: "Luis Miguel (Lucho) · Grupo 4-3",
    revisado: "Estación de formado, seguidor de leva, sistema mecánico de avance (bujes/rodamientos), plancha porta-espárrago, tiempos mecánicos y eléctricos, formación, paso y sellado.",
    hallazgos: "Se bajó la estación de formado y se cambió el seguidor de leva que se encontraba partido. Se bajó el sistema mecánico de avance encontrando bujes totalmente desgastados, los cuales se reemplazaron por rodamientos. Se instaló todo, se tomaron tiempos mecánicos y eléctricos, se enhebró y se tomó formación, paso y sellado; el equipo quedó en velocidad 30 listo para limpieza. Nota del turno anterior: la plancha porta-espárrago tiene un orificio adelantado que ha partido espárragos repetidamente.",
    piezas: [
      { cod: "", d: "Rectificar plancha porta-espárrago en mecanizado (orificio adelantado que parte espárragos)", q: "1", urgencia: "alta", tipo: "mecanica" }
    ],
    fotos: [],
    estado: "abierta",
    createdAt: "2026-11-24T21:18:00.000Z"
  },
  {
    id: "insp-20261120-blister8-sellado",
    eq: "Blíster 8",
    fecha: "2026-11-20",
    tipo: "parada",
    quien: "Alexander Algarín · Grupo 4-1",
    revisado: "Estación de sellado, rodamientos lineales, anillos seeger, tiempo mecánico, formatería, parámetros de soplado/temperatura y túnel de calefacción.",
    hallazgos: "El 19/11 se bajó la estación de sellado para subir rodamientos lineales e instalar anillos seeger, encontrando pistas exteriores de rodamientos partidos en los bordes. El 20/11 se retiraron las piezas reparadas de mecanizado (extracción y montaje en prensa hidráulica CNC), se armó y lubricó la estación de sellado, se ubicó tiempo mecánico, se montó formatería, se ajustaron parámetros de soplado/temperatura y se calibró túnel de calefacción. Equipo entregado operativo.",
    piezas: [],
    fotos: [],
    estado: "cerrada",
    createdAt: "2026-11-20T07:34:00.000Z"
  },
  {
    id: "insp-20261120-141328043-captador",
    eq: "141328043",
    fecha: "2026-11-20",
    tipo: "rutina",
    quien: "Alexander Algarín · Grupo 4-1",
    revisado: "Captador de polvo (8 filtros cilíndricos), mermas y área técnica del Recubridor R400.",
    hallazgos: "Se limpiaron los 8 filtros cilíndricos del captador de polvo bajados en el turno anterior, se recogió y retiró la merma hasta el centro de acopio y se realizó limpieza y organización completa del área técnica.",
    piezas: [],
    fotos: [],
    estado: "cerrada",
    createdAt: "2026-11-20T07:34:00.000Z"
  },
  {
    id: "insp-20261115-17365011-fillomatic",
    eq: "17365011",
    fecha: "2026-11-15",
    tipo: "correctiva",
    quien: "Miguel De la Hoz · Grupo 4-2",
    revisado: "Sistema Fill-O-Matic (piñones de transmisión) y cargador de la Tableteadora Fette 2020-2.",
    hallazgos: "Se revisó el Fill-O-Matic encontrando 2 piñones con maltrato; se reemplazaron por piñones nuevos de stock y se entregó la pieza óptima. Nota del 16/11: el cargador se atascó y partió el fusible mecánico del Fill-O-Matic en dos ocasiones seguidas.",
    piezas: [
      { cod: "", d: "Revisar causa de atasco en cargador y verificar stock de fusibles mecánicos Fill-O-Matic", q: "2", urgencia: "alta", tipo: "mecanica" }
    ],
    fotos: [],
    estado: "abierta",
    createdAt: "2026-11-15T22:29:00.000Z"
  },
  {
    id: "insp-20261110-blister9-sellado",
    eq: "Blíster 9",
    fecha: "2026-11-10",
    tipo: "parada",
    quien: "Jhon Pájaro · Grupo 4-1",
    revisado: "Estación de sellado completa: rodamientos lineales, roscas M6 de sujeción de leva, eje seguidor de leva, resorte y tiempo mecánico.",
    hallazgos: "Intervención de 9 horas por problemas de filtración. Se bajó la estación de sellado, se cambiaron los rodamientos lineales, se repararon las roscas M6 de sujeción de la leva y se reemplazó el rodamiento del eje seguidor de leva junto con el resorte. Se armó y montó nuevamente en equipo, se ubicó tiempo mecánico, se realizaron pruebas OK y se entregó a producción.",
    piezas: [],
    fotos: [],
    estado: "cerrada",
    createdAt: "2026-11-10T19:43:00.000Z"
  },
  {
    id: "insp-20261110-17334017-cuchillas",
    eq: "17334017",
    fecha: "2026-11-10",
    tipo: "parada",
    quien: "Diego Chacón / Jhon Pájaro",
    revisado: "Bloque de corte Schmucker MS235: cuchillas verticales, rodamientos, resortes, limpiadores y tornillería de fijación.",
    hallazgos: "Se realizó mantenimiento al sistema de corte: se cambiaron las cuchillas verticales y sus rodamientos, se desmontaron cuchillas del bloque para afilar y limpiar, se engrasaron resortes, se voltearon limpiadores y se cambiaron 2 tornillos de fijación. Equipo entregado operativo.",
    piezas: [
      { cod: "", d: "Enviar a mecanizado juego de cuchillas de repuesto para afilado", q: "1", urgencia: "media", tipo: "mecanica" }
    ],
    fotos: [],
    estado: "abierta",
    createdAt: "2026-11-10T19:43:00.000Z"
  },
  {
    id: "insp-20261110-17303007-agitador",
    eq: "17303007",
    fecha: "2026-11-10",
    tipo: "parada",
    quien: "Oscar Hernández · Sede 2",
    revisado: "Motor agitador, chumacera, cuñas y campana de Tanque de Fabricación #2 (Sede 2).",
    hallazgos: "Se bajó el motor del agitador, se cambió la chumacera y las cuñas, se limpió la campana y se realizaron pruebas a 1800 rpm. Entregado operativo a supervisora.",
    piezas: [],
    fotos: [],
    estado: "cerrada",
    createdAt: "2026-11-10T20:46:00.000Z"
  },
  {
    id: "insp-20261109-17332002-tablero-sellado",
    eq: "17332002",
    fecha: "2026-11-09",
    tipo: "parada",
    quien: "Luis Miguel (Lucho) · Grupo 4-3",
    revisado: "Tablero eléctrico principal (tornillería y componentes eléctricos) y estación de sellado de Blíster 2.",
    hallazgos: "Se realizó mantenimiento preventivo al tablero eléctrico con ajuste de tornillería y limpieza de componentes eléctricos. Adicionalmente se armó y montó la estación de sellado, se cuadraron tiempos y quedó formando.",
    piezas: [],
    fotos: [],
    estado: "cerrada",
    createdAt: "2026-11-09T08:17:00.000Z"
  },
  {
    id: "insp-20261108-17332005-sellado-general",
    eq: "17332005",
    fecha: "2026-11-08",
    tipo: "parada",
    quien: "Alfonso Orozco / Samith Sanjuán · Sede 2",
    revisado: "Estación de sellado (camisa de rodamiento, seguidor de leva), electroválvula, mangueras de refrigeración/aire comprimido, cableado y lubricación general de Blíster 5.",
    hallazgos: "El 01/11 se desarmó la estación de sellado para corregir desplazamiento de rodamiento: se instaló anillo seeger en la camisa del rodamiento y se aplicó trabador de rosca al tornillo del seguidor de leva. El 08/11 se instalaron canaletas, se fijó la electroválvula, se organizaron mangueras de refrigeración, aire comprimido y cableado con amarres plásticos, y se realizó limpieza y lubricación general del equipo.",
    piezas: [],
    fotos: [],
    estado: "cerrada",
    createdAt: "2026-11-08T21:24:00.000Z"
  },
  {
    id: "insp-20261108-5101001-rodamientos",
    eq: "5101001",
    fecha: "2026-11-08",
    tipo: "parada",
    quien: "Alfonso Orozco / Samith Sanjuán · Sede 2",
    revisado: "Bomba de agua fría #25 (Sede 2): rodamientos, acople, carcasa, presión (manómetro 0–100 psi) y parte eléctrica.",
    hallazgos: "Se desmontó la bomba #25 por ruido anormal en rodamientos (dejando operando la #26). Se reemplazaron los rodamientos, se aplicó pintura azul, se acopló y conectó en sitio y el 19/11 se instaló manómetro 0–100 psi. ALERTA 24/11: la bomba presentó cortocircuito y quedó fuera de servicio (Sede 2 operando sin redundancia, solo con Bomba #26).",
    piezas: [
      { cod: "", d: "Diagnóstico eléctrico/rebobinado de Bomba #25 tras cortocircuito del 24/11 (Sede 2 sin respaldo de agua fría)", q: "1", urgencia: "alta", tipo: "electrica" }
    ],
    fotos: [],
    estado: "abierta",
    createdAt: "2026-11-08T21:24:00.000Z"
  },
  {
    id: "insp-20261108-17333009-limpieza-mecanica",
    eq: "17333009",
    fecha: "2026-11-08",
    tipo: "rutina",
    quien: "Grupo 4-2",
    revisado: "Sistema mecánico general, recolectores y sistema de lubricación por goteo de NJP 3.",
    hallazgos: "Se realizó limpieza integral de los recolectores, suministros del sistema de lubricación por goteo y limpieza total del sistema mecánico de la encapsuladora.",
    piezas: [],
    fotos: [],
    estado: "cerrada",
    createdAt: "2026-11-08T21:32:00.000Z"
  },
  {
    id: "insp-20261104-130378001-captador-filtros",
    eq: "130378001",
    fecha: "2026-11-04",
    tipo: "parada",
    quien: "Alexander Algarín / Jhon Pájaro / Diego Chacón",
    revisado: "Captador de polvo, blower, filtros Herding (20 uds), estructura porta-filtros, válvula de vapor by-pass y piso técnico WIP de Huttlin 400.",
    hallazgos: "Mantenimiento mayor entre el 29/10 y el 04/11: retiro de 18 filtros usados para destrucción, lavado profundo de captador de polvo y blower con alcohol, aire comprimido e hidrolavadora, reparación de roscas y cambio de tornillería de porta-filtros, instalación de 20 filtros Herding nuevos y cambio de válvula de vapor by-pass en piso técnico. Se probó 60 min en vacío sin alarmas y se entregó para limpieza profunda. Seguimiento posterior: se reportó fuga en válvula de vapor 1\" en piso técnico WIP (11/11) y fuga en el módulo de filtrado de la unidad de mantenimiento FRL del captador (15/11).",
    piezas: [
      { cod: "", d: "Válvula de vapor 1\" (piso técnico WIP — presenta fuga reportada el 11/11)", q: "1", urgencia: "alta", tipo: "pieza" },
      { cod: "", d: "Unidad de mantenimiento (FRL) del captador de polvo (fuga en módulo de filtrado reportada el 15/11)", q: "1", urgencia: "alta", tipo: "pieza" }
    ],
    fotos: [],
    estado: "abierta",
    createdAt: "2026-11-04T20:06:00.000Z"
  },
  {
    id: "insp-20261102-130378002-filtros-manga",
    eq: "130378002",
    fecha: "2026-11-02",
    tipo: "parada",
    quien: "Miguel De la Hoz / Yesid Anaya / Luis Miguel",
    revisado: "Filtros de manga (6 uds), porta-filtros, captador de polvo y tablero principal de proceso de Huttlin 600.",
    hallazgos: "Se reemplazaron los 6 filtros de manga del equipo y se soldó tornillo en porta-filtro. En intervenciones posteriores (07/11, 21/11 y 24/11) se realizó limpieza del captador de polvo y mantenimiento con ajuste de tornillería al tablero principal de proceso.",
    piezas: [],
    fotos: [],
    estado: "cerrada",
    createdAt: "2026-11-02T21:35:00.000Z"
  },
  {
    id: "insp-20260902-17333007-torreta",
    eq: "17333007",
    fecha: "2026-09-02",
    tipo: "parada",
    quien: "",
    revisado: "Torreta: desmontaje y verificación del estado de los rodamientos. Transmisión. Tablero eléctrico y cableado en contactores. Rectificadores.",
    hallazgos: "Se desmontó la torreta y se verificó el estado de los rodamientos, encontrándose en buen estado (OK). Se realizó limpieza y engrase general de la torreta. Se limpió el tablero eléctrico y se ajustó el cableado en contactores. Se realizó limpieza de la transmisión, la cual presentaba acumulación de producto. Se fabricó rosca M6 para los rectificadores, debido a que la rosca original se encontraba desgastada.",
    piezas: [],
    estado: "cerrada",
    createdAt: "2026-09-02T00:00:00.000Z"
  },
  {
    id: "insp-20260903-17332002-correas",
    eq: "17332002",
    fecha: "2026-09-03",
    tipo: "parada",
    quien: "",
    revisado: "Inspección y mantenimiento general del equipo: correas de sellado, accionamiento principal/reductor, moldeo/soplado y corte/troqueladora. Tablero eléctrico.",
    hallazgos: "Se realizó cambio de 3 correas por desgaste: 2 correas 741203124, correspondientes a sellado y accionamiento principal/reductor, y 1 correa 741203123, correspondiente a moldeo/soplado. Queda pendiente el cambio de la correa de corte/troqueladora 741203124, la cual queda marcada en rojo para la próxima intervención. Se realizó limpieza del tablero eléctrico.",
    piezas: [
      { cod: "741203124", d: "Correa dentada T20/1460 — corte/troqueladora (marcada en rojo para la próxima intervención)", q: "1", urgencia: "media" }
    ],
    estado: "abierta",
    createdAt: "2026-09-03T00:00:00.000Z"
  },
  {
    id: "insp-20260904-17334017-brazo-dosificador",
    eq: "17334017",
    fecha: "2026-09-04",
    tipo: "rutina",
    quien: "",
    revisado: "Brazo del sistema dosificador y sus componentes: estado y funcionamiento del mecanismo.",
    hallazgos: "Se realizó mantenimiento al brazo del sistema dosificador. Se efectuó limpieza y lubricación general del brazo y sus componentes, verificando el estado y funcionamiento del mecanismo. Sin novedades.",
    piezas: [],
    estado: "cerrada",
    createdAt: "2026-09-04T00:00:00.000Z"
  },
  {
    id: "insp-20260804-17332009-mantenimiento-general",
    eq: "17332009",
    fecha: "2026-08-04",
    tipo: "parada",
    quien: "",
    revisado: "Mantenimiento general del equipo: filtros de bomba, paletas de grafito, resortes de la plancha de formado, engranajes de los tornillos sin fin, mangueras de enfriamiento y racor, sensores fotoeléctricos.",
    hallazgos: "Se realizó limpieza de filtros de bomba y revisión de las paletas de grafito. Se cambiaron los resortes de la plancha de formado. Se realizó limpieza y lubricación de los engranajes de los tornillos sin fin. Se cambiaron las mangueras de enfriamiento y se realizó cambio de racor. Se calibraron los sensores fotoeléctricos del equipo.",
    piezas: [],
    estado: "cerrada",
    createdAt: "2026-08-04T00:00:00.000Z"
  }
];
