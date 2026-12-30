---
tipo: moc
tags: [inicio, fracttal, pendiente-fracttal]
---

# 📋 Cola de Legalización en Fracttal (Auditoría)

> Toda intervención técnica documentada debe quedar legalizada con su número de OT en Fracttal.
> Exportación tabular lista en `../export-fracttal/ots-para-legalizar-fracttal.csv`.
> [[MOC-Planta|← Volver al Mapa de Planta]]

## ⏳ Pendientes por legalizar (30)

- [ ] **2026-12-29** · [[17333005 - Encapsuladora BOSCH GKF 2600]] · [[MTTO-2026-12-29-encapsuladora-bosch-gkf-2600|Ver detalle]] (rutina · Taller)
  - **Zonas:** [[Alimentación y orientación]], [[Dosificación (tamping - disco)]], [[Eléctrico, sensores y HMI]]
  - **Trabajo:** En la foto se ve un cable gris con conector metálico colgando sin conectar junto a la tolva. No se sabe todavía de qué es ni si va siempre suelto. No se intervino la máquina. Refer
  - **Cerrar con:** `npm run mtto -- legalizar --id insp-20261229-17333005-conector-tolva --ot <OT-FRACTTAL>`

- [ ] **2026-12-29** · [[17333005 - Encapsuladora BOSCH GKF 2600]] · [[MTTO-2026-12-29-encapsuladora-bosch-gkf-2600|Ver detalle]] (correctiva · Taller)
  - **Zonas:** [[Eléctrico, sensores y HMI]]
  - **Trabajo:** La pantalla de mando quedó en blanco de forma progresiva y no permitía operar. Se conectó un monitor externo a la salida XDVI del PC industrial, con los cables XVID (negro) y XSER 
  - **Cerrar con:** `npm run mtto -- legalizar --id insp-20261229-17333005-pantalla-hmi --ot <OT-FRACTTAL>`

- [ ] **2026-12-03** · [[17333005 - Encapsuladora BOSCH GKF 2600]] · [[MTTO-2026-12-03-encapsuladora-bosch-gkf-2600|Ver detalle]] (correctiva · Bladimir)
  - **Zonas:** [[Estación de rechazo]], [[Descarga y limpieza de moldes]], [[Eléctrico, sensores y HMI]]
  - **Trabajo:** Los botadores de cápsulas no conformes estaban doblados: se reemplazaron los más deteriorados y se enderezaron los demás. En las pruebas algunos seguían rozando las estaciones desp
  - **Cerrar con:** `npm run mtto -- legalizar --id insp-20261203-17333005-botadores --ot <OT-FRACTTAL>`

- [ ] **2026-11-24** · [[17333005 - Encapsuladora BOSCH GKF 2600]] · [[MTTO-2026-11-24-encapsuladora-bosch-gkf-2600|Ver detalle]] (correctiva · Lucho)
  - **Zonas:** [[Descarga y limpieza de moldes]]
  - **Trabajo:** El pin del cilindro del expulsor 2/7 estaba partido. Se reemplazó y quedó operativo. Reporte H20261124-2553.
  - **Cerrar con:** `npm run mtto -- legalizar --id insp-20261124-17333005-expulsor-2-7 --ot <OT-FRACTTAL>`

- [ ] **2026-11-06** · [[17333005 - Encapsuladora BOSCH GKF 2600]] · [[MTTO-2026-11-06-encapsuladora-bosch-gkf-2600|Ver detalle]] (correctiva · Lucho)
  - **Zonas:** [[Descarga y limpieza de moldes]]
  - **Trabajo:** El cilindro 1/1 estaba dañado. Se reemplazó, se armó de nuevo y se alinearon 2 estaciones. Quedó operativo. En el turno siguiente hubo llamados por expulsores y palpadores de cápsu
  - **Cerrar con:** `npm run mtto -- legalizar --id insp-20261106-17333005-expulsor-1-1 --ot <OT-FRACTTAL>`

- [ ] **2026-10-12** · [[17333005 - Encapsuladora BOSCH GKF 2600]] · [[MTTO-2026-10-12-encapsuladora-bosch-gkf-2600|Ver detalle]] (correctiva · Alexander Algarín)
  - **Zonas:** [[Dosificación (tamping - disco)]], [[Descarga y limpieza de moldes]]
  - **Trabajo:** Se extrajo el tornillo partido que sujeta el slitget y se cambió el pin de expulsión doblado. Se entregó al turno siguiente para montar. Reporte H20261012-1615.
  - **Cerrar con:** `npm run mtto -- legalizar --id insp-20261012-17333005-slitget --ot <OT-FRACTTAL>`

- [ ] **2026-10-09** · [[17333005 - Encapsuladora BOSCH GKF 2600]] · [[MTTO-2026-10-09-encapsuladora-bosch-gkf-2600|Ver detalle]] (correctiva · Yesid Anaya)
  - **Zonas:** [[Dosificación (tamping - disco)]], [[Estación de cierre]]
  - **Trabajo:** Los pines tenían fricción al entrar en el disco. De día se ajustó el raspador y se alinearon los discos. De noche el raspador estaba doblado y seguía golpeando después de alinearlo
  - **Cerrar con:** `npm run mtto -- legalizar --id insp-20261009-17333005-raspador --ot <OT-FRACTTAL>`

- [ ] **2026-10-05** · [[17333005 - Encapsuladora BOSCH GKF 2600]] · [[MTTO-2026-10-05-encapsuladora-bosch-gkf-2600|Ver detalle]] (correctiva · Alexander Algarín)
  - **Zonas:** [[Alimentación y orientación]]
  - **Trabajo:** Se cambió el manifold del bloque 2 y las bases de los bloques orientadores y magazines. Se centraron y alinearon los elementos, se probó y se entregó a producción. Reporte H2026100
  - **Cerrar con:** `npm run mtto -- legalizar --id insp-20261005-17333005-manifold --ot <OT-FRACTTAL>`

- [ ] **2026-10-01** · [[17333005 - Encapsuladora BOSCH GKF 2600]] · [[MTTO-2026-10-01-encapsuladora-bosch-gkf-2600|Ver detalle]] (correctiva · Lucho)
  - **Zonas:** [[Alimentación y orientación]], [[Eléctrico, sensores y HMI]]
  - **Trabajo:** Se cambió el cable multipar de 24 hilos, marcando cada hilo para conectarlo en su sitio. También se cambió el cable de 24 V de la HMI, desde la pantalla hasta el tablero principal 
  - **Cerrar con:** `npm run mtto -- legalizar --id insp-20261001-17333005-cableado --ot <OT-FRACTTAL>`

- [ ] **2026-09-06** · [[17333005 - Encapsuladora BOSCH GKF 2600]] · [[MTTO-2026-09-06-encapsuladora-bosch-gkf-2600|Ver detalle]] (correctiva · Alexander Algarín)
  - **Zonas:** [[Dosificación (tamping - disco)]], [[Eléctrico, sensores y HMI]]
  - **Trabajo:** Se cambiaron el motor y el reductor de la estación de dosificación. Se ajustaron los tiempos mecánicos y electrónicos, se probó y se entregó el equipo. Reporte H20260906-0842.
  - **Cerrar con:** `npm run mtto -- legalizar --id insp-20260906-17333005-motor-dosificacion --ot <OT-FRACTTAL>`

- [ ] **2026-08-18** · [[17333005 - Encapsuladora BOSCH GKF 2600]] · [[MTTO-2026-08-18-encapsuladora-bosch-gkf-2600|Ver detalle]] (correctiva · Jhon)
  - **Zonas:** [[Torreta, ejes y levas]]
  - **Trabajo:** La base portatapa de los segmentos estaba doblada y se cambió. Equipo operativo. Reporte H20260818-0413.
  - **Cerrar con:** `npm run mtto -- legalizar --id insp-20260818-17333005-portatapa --ot <OT-FRACTTAL>`

- [ ] **2026-08-10** · [[17333005 - Encapsuladora BOSCH GKF 2600]] · [[MTTO-2026-08-10-encapsuladora-bosch-gkf-2600|Ver detalle]] (correctiva · Taller)
  - **Zonas:** [[Descarga y limpieza de moldes]], [[Eléctrico, sensores y HMI]]
  - **Trabajo:** Un cilindro estaba en mal estado: se reemplazó. Se fijó con Loctite el conector del sensor de expulsión y se aisló la conexión, que fallaba de forma repetida. Reporte H20260810-023
  - **Cerrar con:** `npm run mtto -- legalizar --id insp-20260810-17333005-expulsor-1-2 --ot <OT-FRACTTAL>`

- [ ] **2026-08-07** · [[17333005 - Encapsuladora BOSCH GKF 2600]] · [[MTTO-2026-08-07-encapsuladora-bosch-gkf-2600|Ver detalle]] (correctiva · Taller)
  - **Zonas:** [[Estación de rechazo]], [[Estación de cierre]], [[Descarga y limpieza de moldes]]
  - **Trabajo:** Se ajustó el bloque de cierre porque rechazaba cápsulas en buen estado. Las mangueras del sistema de limpieza estaban en mal estado. Reporte H20260808-0175.
  - **Cerrar con:** `npm run mtto -- legalizar --id insp-20260807-17333005-mangueras --ot <OT-FRACTTAL>`

- [ ] **2026-11-24** · [[Blíster 8 - Blíster 8]] · [[MTTO-2026-11-24-blister-8|Ver detalle]] (parada · Luis Miguel (Lucho) · Grupo 4-3)
  - **Zonas:** [[Estación de formado]], [[Estación de sellado]], [[Sistema de avance e indexado]], [[Ejes, levas y transmisión]]
  - **Trabajo:** Se bajó la estación de formado y se cambió el seguidor de leva que se encontraba partido. Se bajó el sistema mecánico de avance encontrando bujes totalmente desgastados, los cuales
  - **Cerrar con:** `npm run mtto -- legalizar --id insp-20261124-blister8-formado-avance --ot <OT-FRACTTAL>`

- [ ] **2026-11-20** · [[Blíster 8 - Blíster 8]] · [[MTTO-2026-11-20-blister-8|Ver detalle]] (parada · Alexander Algarín · Grupo 4-1)
  - **Zonas:** [[Estación de formado]], [[Estación de sellado]], [[Sistema de avance e indexado]], [[Ejes, levas y transmisión]]
  - **Trabajo:** El 19/11 se bajó la estación de sellado para subir rodamientos lineales e instalar anillos seeger, encontrando pistas exteriores de rodamientos partidos en los bordes. El 20/11 se 
  - **Cerrar con:** `npm run mtto -- legalizar --id insp-20261120-blister8-sellado --ot <OT-FRACTTAL>`

- [ ] **2026-11-20** · [[141328043 - Recubridor STE TP R400-0]] · [[MTTO-2026-11-20-recubridor-ste-tp-r400-0|Ver detalle]] (rutina · Alexander Algarín · Grupo 4-1)
  - **Zonas:** General
  - **Trabajo:** Se limpiaron los 8 filtros cilíndricos del captador de polvo bajados en el turno anterior, se recogió y retiró la merma hasta el centro de acopio y se realizó limpieza y organizaci
  - **Cerrar con:** `npm run mtto -- legalizar --id insp-20261120-141328043-captador --ot <OT-FRACTTAL>`

- [ ] **2026-11-15** · [[17365011 - Tableteadora Fette P2020-2]] · [[MTTO-2026-11-15-tableteadora-fette-p2020-2|Ver detalle]] (correctiva · Miguel De la Hoz · Grupo 4-2)
  - **Zonas:** [[Alimentador - Fill-O-Matic]], [[Ejes, transmisión y lubricación]]
  - **Trabajo:** Se revisó el Fill-O-Matic encontrando 2 piñones con maltrato; se reemplazaron por piñones nuevos de stock y se entregó la pieza óptima. Nota del 16/11: el cargador se atascó y part
  - **Cerrar con:** `npm run mtto -- legalizar --id insp-20261115-17365011-fillomatic --ot <OT-FRACTTAL>`

- [ ] **2026-11-10** · [[Blíster 9 - Blíster 9]] · [[MTTO-2026-11-10-blister-9|Ver detalle]] (parada · Jhon Pájaro · Grupo 4-1)
  - **Zonas:** [[Estación de sellado]], [[Ejes, levas y transmisión]]
  - **Trabajo:** Intervención de 9 horas por problemas de filtración. Se bajó la estación de sellado, se cambiaron los rodamientos lineales, se repararon las roscas M6 de sujeción de la leva y se r
  - **Cerrar con:** `npm run mtto -- legalizar --id insp-20261110-blister9-sellado --ot <OT-FRACTTAL>`

- [ ] **2026-11-10** · [[17334017 - Encelofanadora Marchesini MS235]] · [[MTTO-2026-11-10-encelofanadora-marchesini-ms|Ver detalle]] (parada · Diego Chacón / Jhon Pájaro)
  - **Zonas:** [[Bloque de corte y cuchillas]], [[Ejes, levas y mecánica]]
  - **Trabajo:** Se realizó mantenimiento al sistema de corte: se cambiaron las cuchillas verticales y sus rodamientos, se desmontaron cuchillas del bloque para afilar y limpiar, se engrasaron reso
  - **Cerrar con:** `npm run mtto -- legalizar --id insp-20261110-17334017-cuchillas --ot <OT-FRACTTAL>`

- [ ] **2026-11-10** · [[17303007 - Tanque de Procesamiento de Jarabe # 2]] · [[MTTO-2026-11-10-tanque-de-procesamiento-de-j|Ver detalle]] (parada · Oscar Hernández · Sede 2)
  - **Zonas:** [[Estación principal de proceso]], [[Ejes, transmisión y rodamientos]]
  - **Trabajo:** Se bajó el motor del agitador, se cambió la chumacera y las cuñas, se limpió la campana y se realizaron pruebas a 1800 rpm. Entregado operativo a supervisora.
  - **Cerrar con:** `npm run mtto -- legalizar --id insp-20261110-17303007-agitador --ot <OT-FRACTTAL>`

- [ ] **2026-11-09** · [[17332002 - Blisteadora#2 UPS300R Uhlmann]] · [[MTTO-2026-11-09-blisteadora-2-ups300r-uhlman|Ver detalle]] (parada · Luis Miguel (Lucho) · Grupo 4-3)
  - **Zonas:** [[Estación de sellado]]
  - **Trabajo:** Se realizó mantenimiento preventivo al tablero eléctrico con ajuste de tornillería y limpieza de componentes eléctricos. Adicionalmente se armó y montó la estación de sellado, se c
  - **Cerrar con:** `npm run mtto -- legalizar --id insp-20261109-17332002-tablero-sellado --ot <OT-FRACTTAL>`

- [ ] **2026-11-08** · [[17332005 - Blisteadora#5 UPS300Rent]] · [[MTTO-2026-11-08-blisteadora-5-ups300rent|Ver detalle]] (parada · Alfonso Orozco / Samith Sanjuán · Sede 2)
  - **Zonas:** [[Estación de sellado]], [[Alimentación y tolva]], [[Ejes, levas y transmisión]], [[Neumática, vacío y calefacción]], [[Eléctrico, sensores y HMI]]
  - **Trabajo:** El 01/11 se desarmó la estación de sellado para corregir desplazamiento de rodamiento: se instaló anillo seeger en la camisa del rodamiento y se aplicó trabador de rosca al tornill
  - **Cerrar con:** `npm run mtto -- legalizar --id insp-20261108-17332005-sellado-general --ot <OT-FRACTTAL>`

- [ ] **2026-11-08** · [[5101001 - Bomba de Recirculación de Agua # 25]] · [[MTTO-2026-11-08-bomba-de-recirculacion-de-ag|Ver detalle]] (parada · Alfonso Orozco / Samith Sanjuán · Sede 2)
  - **Zonas:** General
  - **Trabajo:** Se desmontó la bomba #25 por ruido anormal en rodamientos (dejando operando la #26). Se reemplazaron los rodamientos, se aplicó pintura azul, se acopló y conectó en sitio y el 19/1
  - **Cerrar con:** `npm run mtto -- legalizar --id insp-20261108-5101001-rodamientos --ot <OT-FRACTTAL>`

- [ ] **2026-11-08** · [[17333009 - 17333009]] · [[MTTO-2026-11-08-17333009|Ver detalle]] (rutina · Grupo 4-2)
  - **Zonas:** [[Filtros, limpieza y seguridad]]
  - **Trabajo:** Se realizó limpieza integral de los recolectores, suministros del sistema de lubricación por goteo y limpieza total del sistema mecánico de la encapsuladora.
  - **Cerrar con:** `npm run mtto -- legalizar --id insp-20261108-17333009-limpieza-mecanica --ot <OT-FRACTTAL>`

- [ ] **2026-11-04** · [[130378001 - Equipo Lecho Fluido Huttlin 400]] · [[MTTO-2026-11-04-equipo-lecho-fluido-huttlin-|Ver detalle]] (parada · Alexander Algarín / Jhon Pájaro / Diego Chacón)
  - **Zonas:** [[Captador de polvo y filtros]], [[Manejadora de aire y calefacción]], [[Instrumentación y control]]
  - **Trabajo:** Mantenimiento mayor entre el 29/10 y el 04/11: retiro de 18 filtros usados para destrucción, lavado profundo de captador de polvo y blower con alcohol, aire comprimido e hidrolavad
  - **Cerrar con:** `npm run mtto -- legalizar --id insp-20261104-130378001-captador-filtros --ot <OT-FRACTTAL>`

- [ ] **2026-11-02** · [[130378002 - Equipo Lecho Fluido HUTTLIN 600]] · [[MTTO-2026-11-02-equipo-lecho-fluido-huttlin-|Ver detalle]] (parada · Miguel De la Hoz / Yesid Anaya / Luis Miguel)
  - **Zonas:** [[Captador de polvo y filtros]], [[Instrumentación y control]]
  - **Trabajo:** Se reemplazaron los 6 filtros de manga del equipo y se soldó tornillo en porta-filtro. En intervenciones posteriores (07/11, 21/11 y 24/11) se realizó limpieza del captador de polv
  - **Cerrar con:** `npm run mtto -- legalizar --id insp-20261102-130378002-filtros-manga --ot <OT-FRACTTAL>`

- [ ] **2026-09-02** · [[17333007 - Encapsuladora NJP 1200-2]] · [[MTTO-2026-09-02-encapsuladora-njp-1200-2|Ver detalle]] (parada · Taller)
  - **Zonas:** [[Alimentación y orientación]], [[Torreta, ejes y levas]], [[Eléctrico, sensores y HMI]]
  - **Trabajo:** Se desmontó la torreta y se verificó el estado de los rodamientos, encontrándose en buen estado (OK). Se realizó limpieza y engrase general de la torreta. Se limpió el tablero eléc
  - **Cerrar con:** `npm run mtto -- legalizar --id insp-20260902-17333007-torreta --ot <OT-FRACTTAL>`

- [ ] **2026-09-03** · [[17332002 - Blisteadora#2 UPS300R Uhlmann]] · [[MTTO-2026-09-03-blisteadora-2-ups300r-uhlman|Ver detalle]] (parada · Taller)
  - **Zonas:** [[Estación de formado]], [[Estación de sellado]], [[Estación de troquel y corte]], [[Ejes, levas y transmisión]]
  - **Trabajo:** Se realizó cambio de 3 correas por desgaste: 2 correas 741203124, correspondientes a sellado y accionamiento principal/reductor, y 1 correa 741203123, correspondiente a moldeo/sopl
  - **Cerrar con:** `npm run mtto -- legalizar --id insp-20260903-17332002-correas --ot <OT-FRACTTAL>`

- [ ] **2026-09-04** · [[17334017 - Encelofanadora Marchesini MS235]] · [[MTTO-2026-09-04-encelofanadora-marchesini-ms|Ver detalle]] (rutina · Taller)
  - **Zonas:** [[Dosificación y llenado]]
  - **Trabajo:** Se realizó mantenimiento al brazo del sistema dosificador. Se efectuó limpieza y lubricación general del brazo y sus componentes, verificando el estado y funcionamiento del mecanis
  - **Cerrar con:** `npm run mtto -- legalizar --id insp-20260904-17334017-brazo-dosificador --ot <OT-FRACTTAL>`

- [ ] **2026-08-04** · [[17332009 - Blisteadora #7 MARCHESINI EVO MB451]] · [[MTTO-2026-08-04-blisteadora-7-marchesini-evo|Ver detalle]] (parada · Taller)
  - **Zonas:** [[Estación de formado]], [[Ejes, levas y transmisión]], [[Neumática, vacío y calefacción]], [[Eléctrico, sensores y HMI]]
  - **Trabajo:** Se realizó limpieza de filtros de bomba y revisión de las paletas de grafito. Se cambiaron los resortes de la plancha de formado. Se realizó limpieza y lubricación de los engranaje
  - **Cerrar con:** `npm run mtto -- legalizar --id insp-20260804-17332009-mantenimiento-general --ot <OT-FRACTTAL>`

## ✅ Ya legalizadas en Fracttal (0)

_Aún no se han marcado OTs como legalizadas._
