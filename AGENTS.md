# AGENTS.md — Entorno Operativo de Mantenimiento (Farmacápsulas)

Eres el asistente de ingeniería y operaciones de mantenimiento de **Farmacápsulas** (Sede 4 y Sede 2 / Planta 2, Barranquilla). Este repositorio unifica la **App Web** (GitHub Pages + Firebase), la **Red de Conocimiento en Obsidian** (`obsidian-mtto/`), el **Servidor MCP** (`mcp/`) y las tablas de carga/auditoría para **Fracttal**.

> **Varios asistentes a la vez:** antes de editar, mira en `docs/REPARTO-IA.md` qué carpetas le tocan a cada uno.

## Arquitectura y Fuentes de Verdad

Usa siempre el CLI (`npm run mtto`) o la bóveda `obsidian-mtto/` antes de abrir archivos de datos gigantes (`assets/equipos.js`, `assets/js/reportes-data.js`, `assets/js/machines-data.js`):

- **Memoria Obsidian (leer primero para contexto rápido):**
  - `obsidian-mtto/00-Inicio/MOC-Planta.md` — Mapa maestro de la planta.
  - `obsidian-mtto/00-Inicio/Cola-Legalizacion-Fracttal.md` — Intervenciones pendientes por legalizar en Fracttal.
  - `obsidian-mtto/00-Inicio/Consumo-y-Alertas.md` — Repuestos en stock 0 y rotación regular.
  - `obsidian-mtto/00-Inicio/Preparacion-Fracttal.md` — Alistamiento de equipos para carga a Fracttal.
  - `obsidian-mtto/01-Equipos/` — Ficha unificada de cada máquina (zonas atacadas, pendientes, repuestos, mantenimientos, manuales).
  - `obsidian-mtto/02-Zonas/` — Nodos transversales por estación (ej. *Estación de sellado*, *Estación de troquel y corte*).
  - `obsidian-mtto/03-Repuestos/` — Repuestos compartidos entre múltiples equipos.
  - `obsidian-mtto/04-Mantenimientos/` — Bitácora fechada: qué se revisó, qué hicimos para repararlo, qué quedó pendiente y OT en Fracttal.
- **Datos versionados del repositorio:**
  - `assets/equipos.js` — Plan DMM-179 (346 equipos, códigos internos y repuestos con `r.cod`, `r.d`, `r.s`, `r.q`, `r.e`, `r.ub`, `r.xls`).
  - `assets/js/machines-data.js` — Fichas técnicas ricas, sistemas, fallas y documentos.
  - `assets/js/inspecciones-registro.js` — Bitácora oficial de intervenciones detalladas (**qué se revisó, qué hicimos para repararlo, qué quedó pendiente y estado de legalización Fracttal**).
  - `assets/js/componentes-registro.js` — Cambios de piezas seguidos por posición exacta en máquina.
  - `assets/js/mtto-data.js` y `assets/js/reportes-data.js` — Registro diario histórico y reportes de turno.
  - `assets/js/reportes-ligero-data.js` — Copia sin mensajes ni novedades con la que abre la app. La genera `npm run sync` desde `reportes-data.js`: no editarla a mano. `sw.js` guarda la app en el celular (explicación y apagado dentro del archivo).
  - `assets/js/compras-data.js` — Histórico de requisiciones y órdenes de compra (RE355 / MiPortal).
  - `assets/js/zonas-mtto.js` y `assets/js/abastecimiento.js` — Motor de cobertura por zonas, alertas de stock bajo y consumo regular.
  - `manuales/electrico/` — Plano vivo: buscador eléctrico de MS235, ML642 y Stick Pack (aparatos, cables, tablero, LED del PLC y revisión paso a paso). `datos/` y `hojas/` salen del PDF con `scripts/extraer-electrico.py`: no editarlos a mano. Formato y enlaces directos en `manuales/electrico/FORMATO.md`.
  - `manuales/repuestos/` — Despiece navegable de Integra320 y Stick Pack: láminas del catálogo con cada código señalado, búsqueda y lista para pedir. `datos/`, `hojas/`, `mini/` y `pasos/` salen del PDF y de `docs/transcripcion/repuestos-*.json` con `scripts/despiece-repuestos.py`: no editarlos a mano. Enlace directo a una pieza: `index.html#integra320/p/CÓDIGO`.
  - `manuales/integra320/guia/` — Guía 3D de la Integra320, hecha por código (`maquina.js`). `datos.js` tiene las estaciones y la tabla de revisiones; `pasos.js`, los pasos copiados del manual de calibrado. Enlaces: `index.html#est/sella`, `#revisa/600`, `#rev/PÁGINA`.
  - `manuales/ms235/guia/` — Guía 3D de la MS235. `escena.json` es una copia reducida de la salida de `scripts/gemelo-ms235/build.mjs`; `maquina.js` le pone materiales y movimiento; `datos.js`, el recorrido.
  - `manuales/motor3d/` — Motor 3D compartido: `motor.js` (materiales, formas, cámara, letreros) y `sombra.js` (sombras de contacto, también en la Blister 3). Al cambiarlo, subir el `?v=` de quien lo importa.
- **Exportaciones para Fracttal:**
  - `export-fracttal/activos-y-subequipos.csv`
  - `export-fracttal/repuestos-bom.csv`
  - `export-fracttal/pendientes-y-hallazgos.csv`
  - `export-fracttal/ots-para-legalizar-fracttal.csv`
  - `export-fracttal/resumen-alistamiento-fracttal.csv`
- **Servidor MCP (conexión en vivo con Firebase):** `mcp/` (`mcp/stdio.mjs` para uso local; ver `mcp/README.md`).
- **Bóveda Privada Oficial en Obsidian (`../Mantenimiento` — repo privado `theo272004/mantenimiento-farmacapsulas`):**
  - Contiene `cerebro/00_INDICE_CEREBRO.md` (gobierno `DMM-*`, cruce Fracttal One `406` equipos, auditoría ISO, `TAREAS_Y_BACKLOG.md`) y `Farmacapsulas/`.
  - Cuando existe localmente `../Mantenimiento`, `npm run sync` espeja automáticamente la red generada en `../Mantenimiento/red-planta/` sin tocar `cerebro/` ni `.obsidian/`. Nunca copiar documentos internos de `../Mantenimiento/cerebro/` o `Y:\` hacia este repositorio público.

## Comandos del Entorno

Prefiere siempre estos comandos deterministas antes de editar archivos de datos manualmente:

- **Buscar equipo (código, nombre, ruta Obsidian):**
  `npm run mtto -- buscar <texto>`
- **Ver expediente completo de un equipo (zonas, reparaciones, pendientes, repuestos, manuales, Fracttal):**
  `npm run mtto -- ficha <codigo_o_nombre> [--json]`
- **Algo está molestando en una parte (qué ha pasado, qué se hace normalmente, repuesto, código y si hay en almacén):**
  `npm run mtto -- parte <equipo> "<lo que molesta>" [--json]` · Equipos con partes: Blister 3, Integra320, Bosch GKF 2600 y Schmucker MS235. Las partes se definen en `assets/js/partes-equipo.js`; `npm run sync` genera `assets/data/partes/*.json`, que leen las guías 3D. Por MCP: `consultar_parte`.
- **Registrar una intervención / reparación (y actualizar web + Obsidian + CSVs Fracttal):**
  `npm run mtto -- registrar --eq <codigo> --fecha AAAA-MM-DD --tipo <parada|correctiva|rutina|arranque> --quien "<nombre>" --zona "<estacion>" --hecho "<que hicimos para repararlo>" [--pendiente "<texto>"] [--repuesto "cod:desc:cant"] [--ot-fracttal "<OT>"]`
- **Ver cola de intervenciones por legalizar en Fracttal:**
  `npm run mtto -- cola-fracttal [--json]`
- **Marcar una intervención como legalizada con su número de OT en Fracttal:**
  `npm run mtto -- legalizar --id <insp-id> --ot <OT-FRACTTAL> [--nota "<nota>"]`
- **Sincronizar todo el entorno (validar sintaxis JS + regenerar Obsidian + CSVs Fracttal + bump de caché):**
  `npm run sync`
- **Importar nuevo export de WhatsApp (`.zip` / `.txt` en `chats-importados/`):**
  `npm run importar-chat`
- **Correr pruebas del MCP:**
  `npm run test:mcp`

## Reglas e Invariantes Obligatorias

1. **Trazabilidad completa en cada intervención:** todo arreglo debe quedar con **fecha (`AAAA-MM-DD`)**, **equipo**, **zona/estación**, **qué se hizo para repararlo**, **repuestos cambiados o requeridos**, **pendientes abiertos** y **estado de legalización en Fracttal**.
2. **Nunca borrar historial ni pisar fechas reales:** las fechas de intervenciones reales mandan sobre las fechas estimadas del Excel.
3. **Repositorio público — seguridad estricta:** jamás subir credenciales, `.env`, claves de Firebase Auth, ni reportes crudos de `manuales/_almacen/`.
4. **Sincronización antes de commit:** tras cualquier cambio en `assets/` o datos, ejecuta `npm run sync` para actualizar `obsidian-mtto/`, `export-fracttal/` y las versiones `?v=` en `index.html` y `reporte.html`.
5. **Separación de contexto:** este entorno pertenece exclusivamente a operación e ingeniería de mantenimiento de **Farmacápsulas**. No mezclar proyectos externos ni datos personales aquí.
