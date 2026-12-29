// Componentes que se siguen por posición: dónde va cada uno en la máquina,
// cuándo se cambió, cuándo se inspeccionó y cuándo se va a necesitar otra vez.
//
// Sale en la ficha del equipo, pestaña Mantenimiento, como un bloque por
// componente. Como las inspecciones de inspecciones-registro.js, esto viaja con
// el repositorio: lo ve cualquiera que abra el sitio. Los cambios que se anotan
// después desde el propio bloque («Registrar cambio») van a la nube como
// cualquier otro cambio de repuesto y se suman a estos.
//
// Cómo anotar:
//   - "eq"        código interno del equipo (assets/equipos.js)
//   - "titulo"    nombre del grupo de bloques (Correas, Rodamientos…)
//   - items[]:
//       "id"         estable, no se cambia nunca (se usa para unir los cambios
//                    que se registren después en esa misma posición)
//       "ubicacion"  dónde va en la máquina
//       "cod", "d"   código interno de almacén y descripción
//       "cambios"    [{ fecha: AAAA-MM-DD, nota, fuente }] de la más vieja a la más nueva
//       "pendiente"  { desde, nota } si quedó marcada para cambiar
//       "nota"       algo que conviene saber de esa posición
//
window.COMPONENTES_SEGUIDOS = [
  {
    eq: "17332002",
    titulo: "Correas",
    // Informe de mantenimiento del 3 de septiembre de 2026 (el Word decía
    // «Blister 3» y 7 de septiembre por error: fue la Blister 2, el día 3).
    informe: "insp-20260903-17332002-correas",
    items: [
      {
        id: "b2-correa-sellado",
        ubicacion: "Estación de sellado",
        cod: "741203124",
        d: "Correa dentada T20/1460",
        cambios: [{ fecha: "2026-09-03", nota: "Desgaste: agrietamiento y pérdida de tensión", fuente: "Informe de mantenimiento" }],
        nota: "En el plan del Excel la correa de sellado de esta máquina figura como 741203123 (T20/1880); en este cambio se montó la 741203124 (T20/1460). Conviene confirmar cuál lleva."
      },
      {
        id: "b2-correa-accionamiento",
        ubicacion: "Accionamiento principal (reductor)",
        cod: "741203124",
        d: "Correa dentada T20/1460",
        cambios: [{ fecha: "2026-09-03", nota: "Desgaste: agrietamiento y pérdida de tensión", fuente: "Informe de mantenimiento" }]
      },
      {
        id: "b2-correa-moldeo",
        ubicacion: "Estación de moldeo (soplado)",
        cod: "741203123",
        d: "Correa dentada T20/1880",
        cambios: [
          { fecha: "2025-07-14", nota: "Último cambio según el plan del Excel (formado)", fuente: "Plan de mantenimiento" },
          { fecha: "2026-09-03", nota: "Desgaste: agrietamiento y pérdida de tensión", fuente: "Informe de mantenimiento" }
        ]
      },
      {
        id: "b2-correa-troqueladora",
        ubicacion: "Estación de corte / troqueladora",
        cod: "741203124",
        d: "Correa dentada T20/1460",
        cambios: [],
        pendiente: { desde: "2026-09-03", nota: "Quedó marcada en rojo en el mantenimiento del 3 de septiembre para cambiarla en la próxima intervención." }
      }
    ]
  },
  {
    eq: "17332003",
    titulo: "Correas",
    // Cambio de septiembre de 2026 en la Blíster 3. La fecha sale del Excel de
    // mantenimiento del 8 de octubre (sistema motriz, ejecutado el 25-sep-2026).
    items: [
      {
        id: "b3-correa-corta-atras",
        ubicacion: "Sistema motriz · accionamiento principal (correa corta de atrás)",
        cod: "741203124",
        d: "Correa dentada T20/1460",
        cambios: [{
          fecha: "2026-09-25",
          nota: "Cambiada en el mantenimiento grande del 25 de septiembre, el mismo en que se cambiaron los rodamientos (6007 ZZ y de rodillo cilíndrico)",
          fuente: "Excel de mantenimiento (8 oct), sistema motriz"
        }],
        nota: "Ubicación por deducción, sin confirmar a la vista: el Excel de mantenimiento archiva este código en «Sistema motriz» (accionamiento principal; catálogo B1240, pág. 33, PN Uhlmann 901172) y la T20/1460 es la correa corta (la larga, de moldeo, es la T20/1880). El mismo código también sirve en sellado, perforación y troqueladora; si resultara ser una de ésas, se mueve esta posición. El manual (9.5.2, pág. 9-33) dice que esta correa la cambia el Servicio Técnico de Uhlmann."
      }
    ]
  }
  ,
  // Pendientes del 15 de octubre de 2026: bandas por cambiar. Los códigos del maestro
  // que aparecen en las notas son solo una pista; falta confirmar la referencia exacta.
  {
    eq: "17332003", nombre: "Blister 3", titulo: "Bandas",
    items: [
      {
        id: "b3-banda-troquel",
        ubicacion: "Banda transportadora del troquel",
        cod: "", d: "Banda transportadora sin fin (troquel)",
        cambios: [],
        pendiente: { desde: "2026-10-15", nota: "Cambiar la banda transportadora del troquel. Ya se le cambió la lona el 4 de octubre (reporte de turno)." },
        nota: "Falta el código. En el maestro hay 724001300 (banda MAT-02H 3.600×200 sin fin B1240) y la lona 724001280; confirmar cuál es."
      },
      {
        id: "b3-banda-transferencia",
        ubicacion: "Banda de transferencia",
        cod: "", d: "Banda de transferencia",
        cambios: [],
        pendiente: { desde: "2026-10-15", nota: "Cambiar la banda de transferencia." },
        nota: "Falta el código y la referencia."
      }
    ]
  },
  {
    eq: "17332005", nombre: "Blister 5", titulo: "Bandas",
    items: [
      {
        id: "b5-banda-troquel",
        ubicacion: "Banda del troquel",
        cod: "", d: "Banda del troquel",
        cambios: [],
        pendiente: { desde: "2026-10-15", nota: "Cambiar la banda del troquel." },
        nota: "Falta el código y la referencia."
      }
    ]
  },
  {
    eq: "17332002", nombre: "Blister 2", titulo: "Bandas",
    items: [
      {
        id: "b2-banda-transportadora",
        ubicacion: "Banda transportadora",
        cod: "", d: "Banda transportadora",
        cambios: [],
        pendiente: { desde: "2026-10-15", nota: "Cambiar la banda transportadora." },
        nota: "Falta el código. En el maestro hay 724001299 (banda MAT-02H 1.400×160 sin fin UPS300) y 741201010 (banda del troquel B2); confirmar cuál aplica."
      }
    ]
  },
  {
    eq: "17333005", nombre: "Encapsuladora BOSCH GKF 2600", titulo: "Correas",
    items: [
      {
        id: "gkf-correa-principal-z150",
        ubicacion: "Accionamiento principal",
        cod: "741203262", d: "Correa dentada Z=150 1200-8M-30 (Bosch 8-108-136-292)",
        cambios: [],
        pendiente: { desde: "2026-08-31", nota: "Marcada para cambio en la inspección de agosto de 2026. Comprada y recibida (OC 235570). El plan la mostraba con saldo 1 al 8 de octubre." },
        nota: "Catálogo, PDF 35."
      },
      {
        id: "gkf-correa-principal-8m960",
        ubicacion: "Accionamiento principal",
        cod: "741203259", d: "Correa dentada CXP 8M-960-50 HTD (Bosch 8-108-148-303)",
        cambios: [],
        pendiente: { desde: "2026-08-31", nota: "Marcada para cambio en la inspección de agosto de 2026. Comprada y recibida (OC 235570). El plan la mostraba con saldo 1 al 8 de octubre. Va en dos sitios y solo se compró una." },
        nota: "Catálogo, PDF 36. Tensión según el manual: 154 Hz ±5 en el accionamiento principal (PDF 548) y 90 Hz ±5 en el desplazamiento de segmentos (PDF 549). Confirmar en la máquina a cuál corresponde."
      },
      {
        id: "gkf-correa-dosificadora-8m960",
        ubicacion: "Estación dosificadora desconectable",
        cod: "741203259", d: "Correa dentada CXP 8M-960-50 HTD (Bosch 8-108-148-303)",
        cambios: [],
        pendiente: { desde: "2026-08-31", nota: "Marcada para cambio en la inspección de agosto de 2026. Falta comprar la segunda unidad." },
        nota: "Catálogo, PDF 129."
      },
      {
        id: "gkf-correa-dosificadora-3m",
        ubicacion: "Estación dosificadora desconectable",
        cod: "741203260", d: "Correa dentada Z=228 684-3M-9 (Bosch 8-108-137-973)",
        cambios: [],
        pendiente: { desde: "2026-08-31", nota: "Marcada para cambio en la inspección de agosto de 2026. Comprada y recibida (OC 235570). El plan la mostraba con saldo 1 al 8 de octubre." },
        nota: "Catálogo, PDF 129."
      },
      {
        id: "gkf-correa-dosificacion-z160",
        ubicacion: "Accionamiento de la dosificación de polvo",
        cod: "741203258", d: "Correa dentada Z=160 1280-8M-50 (Bosch 8-108-136-291)",
        cambios: [],
        pendiente: { desde: "2026-08-31", nota: "Marcada para cambio en la inspección de agosto de 2026. Comprada y recibida (OC 235570). El plan la mostraba con saldo 1 al 8 de octubre." },
        nota: "Catálogo, PDF 41. El manual pide 90 y 154 Hz ±5 en las correas de la estación dosificadora (PDF 558-559)."
      },
      {
        id: "gkf-correa-disco",
        ubicacion: "Regulación del disco dosificador por motor",
        cod: "741203261", d: "Correa dentada 10T5/885 (Bosch 8-108-136-023)",
        cambios: [],
        pendiente: { desde: "2026-08-31", nota: "Marcada para cambio en la inspección de agosto de 2026. Comprada y recibida (OC 235570). El plan la mostraba con saldo 1 al 8 de octubre." },
        nota: "Catálogo, PDF 136."
      }
    ]
  },
  {
    eq: "17333005", nombre: "Encapsuladora BOSCH GKF 2600", titulo: "Cilindros de expulsión",
    items: [
      {
        id: "gkf-expulsor-1-1",
        ubicacion: "Expulsor 1/1 (estación 10)",
        cod: "", d: "Cilindro de expulsión",
        cambios: [{ fecha: "2026-11-06", nota: "Cilindro dañado, con alarma de sobrecarga en la estación 10", fuente: "Reporte H20261106-2215" }],
        nota: "Bosch solo lista la regleta de 9 cilindros (8-104-236-329, interno 724002177). Anotar marca y referencia del cilindro que se monta."
      },
      {
        id: "gkf-expulsor-1-2",
        ubicacion: "Expulsor 1/2 (estación 10)",
        cod: "", d: "Cilindro de expulsión",
        cambios: [{ fecha: "2026-08-10", nota: "Cilindro en mal estado, con alarma de sobrecarga en la estación 10. El reporte no confirma la posición del cilindro cambiado", fuente: "Reporte H20260810-0234" }],
        nota: "Bosch solo lista la regleta de 9 cilindros (8-104-236-329, interno 724002177). Anotar marca y referencia del cilindro que se monta."
      },
      {
        id: "gkf-expulsor-2-7",
        ubicacion: "Expulsor 2/7",
        cod: "", d: "Pin del cilindro de expulsión",
        cambios: [{ fecha: "2026-11-24", nota: "Pin del cilindro partido", fuente: "Reporte H20261124-2553" }],
        nota: "Bosch solo lista la regleta de 9 cilindros (8-104-236-329, interno 724002177). Anotar marca y referencia del cilindro que se monta."
      }
    ]
  },
  {
    eq: "17333005", nombre: "Encapsuladora BOSCH GKF 2600", titulo: "Dosificación y segmentos",
    items: [
      {
        id: "gkf-motor-dosificacion",
        ubicacion: "Estación de dosificación",
        cod: "", d: "Motor y reductor",
        cambios: [{ fecha: "2026-09-06", nota: "Cambio de motor y reductor, con ajuste de tiempos mecánicos y electrónicos", fuente: "Reporte H20260906-0842" }],
        nota: "Falta la referencia de lo que se montó."
      },
      {
        id: "gkf-base-portatapa",
        ubicacion: "Segmentos",
        cod: "", d: "Base portatapa",
        cambios: [{ fecha: "2026-08-18", nota: "Estaba doblada", fuente: "Reporte H20260818-0413" }],
        nota: "Falta anotar en qué segmento, del 1 al 12."
      },
      {
        id: "gkf-manifold-2",
        ubicacion: "Bloque 2",
        cod: "", d: "Manifold",
        cambios: [{ fecha: "2026-10-05", nota: "Cambio de manifold, con bases de bloques orientadores y magazines", fuente: "Reporte H20261005-1490" }],
        nota: "Falta el código. En abril se compró la regleta 724002177 (OC 236284); confirmar si es la que se montó."
      }
    ]
  }
];
