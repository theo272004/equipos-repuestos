# Reparto de trabajo entre asistentes

Tablero para que Claude y ChatGPT trabajen a la vez sin pisarse. Cada uno toca **solo** sus carpetas.
Antes de empezar, leer también `AGENTS.md`.

## Claude

Carpetas y archivos: todo menos lo que se lista en la sección de ChatGPT.

- [x] Ficha de equipos y Seguimiento caben en el celular.
- [x] Teléfonos ocultos en los reportes de turno (solo quedan los 4 últimos dígitos).
- [x] Los datos grandes no se bajan otra vez si no cambiaron.
- [x] Revisar y publicar la primera entrega de ChatGPT (tareas 1 a 4).
- [x] Máquina 3D en vivo dentro de la presentación (lámina 3, pantallas grandes).
- [x] Guía 3D: abrir o refrescar un paso directo ya no deja la pantalla vacía.
- [ ] Cargar el reporte del día cuando llegue.
- [x] Que la app abra más rápido: el detalle de los reportes llega después y la app queda guardada en el celular (`sw.js`).
- [x] Guía de formado de la Blister 3: `manuales/blister3/guia/` (manual + reportes, sin fotos de planta).
- [ ] Confirmar en planta para esa guía: qué sensor y qué reflectivo son los del paso, dónde está la espiga de elevación, referencia del rodamiento lineal, y que un técnico revise los textos.
- [x] Sellado de la Blister 3, dentro de la misma guía.
- [ ] Confirmar en planta para el sellado: cómo se reconoce la cara buena del PVC que usan, y el punto 10 de la pág. 283 del manual (parece mal traducido).
- [ ] Guía de formado de GB100, Blister 5, 8 y 9: esperar manuales o fotos. No copiar los valores de la Blister 3.
- [ ] Guía 3D de la BOSCH GKF 2600: pendientes en `manuales/gkf2600/recorrido/PENDIENTES.md`.
- [x] Plano vivo, buscador eléctrico de MS235, ML642 y Stick Pack: `manuales/electrico/`.
- [ ] Que un técnico pruebe el Plano vivo junto al tablero: que las siglas coincidan y que la revisión paso a paso sirva.
- [x] Modelo 3D detallado de la Blister 3 (`manuales/blister3/guia/maquina.js`, hecho por código, sin archivos de modelo). `dibujo.js` queda para las arandelas y para equipos sin 3D. Falta comparar con la máquina: fondo de la placa, polea y leva, y el camino del aluminio en la impresora.
- [ ] Sumar al Plano vivo la Blister 3 y la FX30 cuando ChatGPT entregue la transcripción (tareas 13 y 14).
- [x] Revisar y publicar la segunda entrega de ChatGPT (tareas 5 a 8).
- [x] La guía 3D muestra el número del paso, para poder llenar la hoja de prueba.

## ChatGPT

Rama nueva para la segunda entrega: `chatgpt/segunda-entrega`, creada desde `master` actualizado.
Solo estos archivos nuevos. `presentacion/index.html` ya lo mantiene Claude: no editarlo.

Primera entrega, publicada:

- [x] **1.** Página de presentación. Claude le agregó la máquina en vivo.
- [x] **2.** Imagen de portada.
- [x] **3.** Glosario de inglés.
- [x] **4.** Revisión de textos de la guía. Se aplicaron 9 de 38: las que quitaban una duda real o una afirmación demasiado segura. El resto se dejó porque la guía habla sencillo a propósito.

Segunda entrega, publicada menos la 9, que espera un video:

- [x] **5. Guion para presentar** (`presentacion/guion.md`): qué decir en cada una de las 4 láminas, 3 minutos en total. Español y debajo inglés sencillo (nivel A2 a B1). Al final, 6 preguntas que puede hacer la gerencia, con respuesta corta. Lo que no se sepa, "por confirmar".
- [x] **6. Afiche para la máquina** (`presentacion/afiche.html`): una hoja carta para imprimir, con un código QR grande a la guía 3D y tres líneas de uso. El QR va como SVG dentro del archivo y hay que leerlo con un lector antes de entregar.
- [x] **7. Frases de entrega de turno en inglés** (`docs/ingles/entrega-turno.md`): 30 frases y 3 diálogos cortos, con traducción. Inventados y marcados como ejercicio.
- [x] **8. Hoja de prueba para el técnico** (`presentacion/prueba-tecnico.html`): una hoja carta para probar la guía 3D junto a la máquina. Por paso: ¿se entiende?, ¿coincide con la máquina?, ¿qué falta? Con espacio para firma y fecha.
- [ ] **9. Revisión de un video de la máquina** (`docs/revision-video.md`): solo si el dueño del repositorio le pasa el video. Tabla con tiempo, estación, qué se mueve, qué espera y si hay roce. Separar lo que se ve de lo que se supone. El video no se sube.

Tercera entrega. Rama nueva: `chatgpt/tercera-entrega`, creada desde `master` actualizado. Solo estos tres archivos nuevos:

- [x] **10. Hoja de prueba de la Blister 3** (`presentacion/prueba-blister3.html`): una hoja carta para probar la guía de formado y sellado junto a la máquina, con el mismo estilo de `presentacion/prueba-tecnico.html`. QR a https://theo272004.github.io/equipos-repuestos/manuales/blister3/guia/index.html (como SVG dentro del archivo y leído con un lector antes de entregar). Casillas por falla: ¿se entiende?, ¿coincide con la máquina?, ¿qué falta? Abajo, los puntos por confirmar: cuál es el sensor del paso y su reflectivo, dónde está la espiga que levanta el PVC, referencia del rodamiento lineal número del indicador de altura del túnel y cómo se reconoce la cara buena del PVC. Espacio para firma y fecha.
- [x] **11. Inglés de la blistera** (`docs/ingles/blister.md`): 40 palabras y 20 frases de formado y sellado, con traducción y pronunciación sencilla, más 2 diálogos cortos. Nivel A2 a B1. Diálogos inventados y marcados como ejercicio.
- [x] **12. Dónde conseguir los manuales que faltan** (`docs/manuales-blisteras.md`): para GB100, Blister 5, Blister 8 y Blister 9. Tomar marca y modelo de la ficha de cada una en la aplicación; si la ficha no lo dice, "por confirmar". Tabla con fabricante, página oficial, contacto público de servicio y qué dato de la placa pide el fabricante. Solo enlaces oficiales y comprobados: no subir PDF ni usar páginas de descargas.

Cuarta entrega. Rama nueva: `chatgpt/cuarta-entrega`, creada desde `master` actualizado. Leer antes `manuales/electrico/FORMATO.md` y abrir el Plano vivo para ver cómo se usan los datos: https://theo272004.github.io/equipos-repuestos/manuales/electrico/#ms235/KM44.4

- [ ] **13. Plano eléctrico de la Blister 3** (`docs/transcripcion/blister3.json`): está escaneado (`manuales/blister3/B1240-esquema-electrico-0591812.pdf`, 101 páginas) y hay que pasarlo al formato de `FORMATO.md`. Por partes y con un commit por parte: a) `hojas` completas, con título y tipo; b) lista de materiales; c) entradas y salidas del PLC; d) posición de cada sigla en la hoja del tablero; e) posición de las siglas en los circuitos. Los cables (`w`) pueden quedar vacíos. Cada dato se mira en la imagen de la página; lo que no se lea lleva `duda`. Al final, revisar 30 siglas al azar contra el PDF y anotar el resultado en `docs/transcripcion/blister3.md`.
- [ ] **14. Plano eléctrico de la FX30** (`docs/transcripcion/fx30.json` y `.md`): igual que la 13, con `manuales/fx30/FX30PROSTEP-19021-planos-electricos.pdf` (20 páginas). Empezar por esta si se quiere probar el método: es más corta.
- [ ] **15. Etiquetas QR para los tableros** (`presentacion/etiquetas-tablero.html`): una hoja carta con 3 etiquetas para recortar, una por máquina (MS235, ML642 y Stick Pack). Cada una con un QR a su tablero, por ejemplo https://theo272004.github.io/equipos-repuestos/manuales/electrico/index.html#ms235/hoja/B00, y la línea "Escanea y busca la sigla". Los QR van como SVG dentro del archivo y leídos con un lector antes de entregar.

`manuales/blister3/guia/` y `manuales/electrico/` las mantiene Claude: no tocar esas carpetas.

## Reglas para los dos

1. No subir a `master` el trabajo de ChatGPT directamente: va en su rama y Claude lo revisa.
2. No correr `npm run sync` desde la rama de ChatGPT: cambia archivos de Claude.
3. El repositorio es público: sin teléfonos, nombres de trabajadores, fotos de planta, precios ni claves.
4. No inventar datos, ahorros ni porcentajes. Lo que no se sepa se marca "por confirmar".
5. No borrar historial ni reescribir ramas con `--force`.
6. Al terminar una tarea, decir en el mensaje del commit el número. Claude marca la casilla aquí.

## Datos que se pueden usar

- 349 fichas de equipo en la aplicación.
- 493 reportes de turno organizados, desde el 1 de agosto de 2026.
- 30 intervenciones detalladas en la bitácora.
- Guía 3D de la encapsuladora BOSCH GKF 2600, con 149 pasos: https://theo272004.github.io/equipos-repuestos/manuales/gkf2600/guia/
- Aplicación: https://theo272004.github.io/equipos-repuestos/
- Presentación: https://theo272004.github.io/equipos-repuestos/presentacion/
