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
- [x] Revisar la cuarta entrega de ChatGPT (tareas 13 a 15): otras 56 posiciones al azar coinciden con el PDF y los 3 QR abren su máquina.
- [x] Sumar al Plano vivo la Blister 3 y la FX30 con esa transcripción. Se completaron en `blister3.json` las electroválvulas, resistencias y contactores que se reconocen por su símbolo.
- [x] Revisar la quinta entrega de ChatGPT (tareas 16 a 19): los cables de la FX30 calzan con el dibujo y 3090 de los 3202 códigos coinciden con el texto del PDF; de los otros 112, que son dibujo o texto partido, se miró una muestra de 24.
- [x] Corregir en el 3D de la Blister 3 las 13 diferencias graves de `docs/revision-blister3-3d.md` y parte de los detalles.
- [x] Revisar la sexta entrega de ChatGPT (tareas 20 a 23): los trazos se pintaron sobre cuatro hojas y calzan, los QR abren y las hojas salen en una carta. Sus correcciones del Plano vivo ya están en la app.
- [ ] Detalles que quedan en ese 3D: relieve de la puerta y el visor de la impresora (pág. 100), ranura del detector de junta (pág. 101) y vista del accionamiento de la cinta (pág. 111).
- [x] Despiece navegable de la Integra320 y el Stick Pack, con los archivos de la tarea 16: `manuales/repuestos/`, abierto desde la ficha.
- [x] Guía 3D de la Integra320: `manuales/integra320/guia/` (recorrido, revisiones por horas con el punto marcado, estaciones). Por confirmar en la máquina: el cruce de la película por debajo, el lazo antes del corte, la posición de las ventosas, dónde está el filtro de aire y las medidas generales. El manual se contradice en la grasa de las págs. 123, 124 y 175.
- [x] Guía 3D de la MS235: `manuales/ms235/guia/` (buscador por parte, historial, repuesto y recorrido de 11 paradas). Aproximado: tamaños y tiempos del movimiento. El gemelo anterior sigue para desarmar, medir y seguir cables.
- [x] 3D de la Blister 3 con sombras de contacto, inicio más grande, relieve de la impresora y transmisión de la banda. Falta el sensor de juntas del aluminio (pág. 101): el manual no dice en qué punto del camino va.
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

- [x] **13. Plano eléctrico de la Blister 3** (`docs/transcripcion/blister3.json`): está escaneado (`manuales/blister3/B1240-esquema-electrico-0591812.pdf`, 101 páginas) y hay que pasarlo al formato de `FORMATO.md`. Por partes y con un commit por parte: a) `hojas` completas, con título y tipo; b) lista de materiales; c) entradas y salidas del PLC; d) posición de cada sigla en la hoja del tablero; e) posición de las siglas en los circuitos. Los cables (`w`) pueden quedar vacíos. Cada dato se mira en la imagen de la página; lo que no se lea lleva `duda`. Al final, revisar 30 siglas al azar contra el PDF y anotar el resultado en `docs/transcripcion/blister3.md`.
- [x] **14. Plano eléctrico de la FX30** (`docs/transcripcion/fx30.json` y `.md`): igual que la 13, con `manuales/fx30/FX30PROSTEP-19021-planos-electricos.pdf` (20 páginas). Empezar por esta si se quiere probar el método: es más corta.
- [x] **15. Etiquetas QR para los tableros** (`presentacion/etiquetas-tablero.html`): una hoja carta con 3 etiquetas para recortar, una por máquina (MS235, ML642 y Stick Pack). Cada una con un QR a su tablero, por ejemplo https://theo272004.github.io/equipos-repuestos/manuales/electrico/index.html#ms235/hoja/B00, y la línea "Escanea y busca la sigla". Los QR van como SVG dentro del archivo y leídos con un lector antes de entregar.

Quinta entrega. Rama nueva: `chatgpt/quinta-entrega`, creada desde `master` actualizado. Un commit por tarea o por parte, en este orden:

- [x] **16. Catálogos de repuestos** (`docs/transcripcion/repuestos-integra320.json` y `repuestos-stickpack.json`): la app solo tiene 121 de los 567 códigos de la Integra320 y 65 de los 128 del Stick Pack (conteo automático sobre el texto del PDF, sirve de guía). Sacar todos de `manuales/integra320/Integra320-piezas-de-recambio.pdf` (422 páginas) y `manuales/stickpack/StickPack-S3240005-piezas-de-recambio.pdf` (85 páginas). Empezar por el Stick Pack, que es corto. Formato: `{ "id", "nombre", "pdf", "laminas": [{ "p": página del PDF, "conjunto": "57P9R023", "hoja": "1.1", "t": "título o grupo", "ancho", "alto", "piezas": [{ "c": "C280060072", "x", "y", "d": "nombre" }] }] }`. `x` y `y` son el centro del código en la lámina, en puntos del PDF desde la esquina superior izquierda. `d` solo si el catálogo lo escribe; no deducir el nombre por el dibujo. Al final, un `.md` por máquina con cuántas láminas y códigos salieron, y 30 códigos al azar cotejados contra el PDF.
- [x] **17. Cables de la FX30** (`docs/transcripcion/fx30.json`, campo `w`): las hojas 4 a 14, 17 y 18 tienen las líneas como dibujo vectorial, así que los tramos se pueden leer del PDF. Cada cable con número, tramos, bornes y aparatos que toca, como explica `manuales/electrico/FORMATO.md`. Llenar también `hilos`. Un cruce sin punto no es unión. Si no se distingue, `"x": 1`. Mirar cada hoja con los tramos pintados encima antes de entregar. No cambiar lo demás del archivo.
- [x] **18. Revisar el 3D de la Blister 3** (`docs/revision-blister3-3d.md`): abrir el recorrido completo https://theo272004.github.io/equipos-repuestos/manuales/blister3/guia/index.html#recorre/1 y las guías `#funciona/1` y `#sella/1`, y comparar cada estación con las figuras del manual (`manuales/blister3/B1240-manual-de-manejo-ES-V01.pdf`, páginas 75 a 112). Tabla: paso, página, qué muestra el manual, qué muestra el 3D, qué corregir, y si es grave o detalle. Revisar también en celular de 360 de ancho. Solo diferencias que se vean en la figura. No tocar el código.
- [x] **19. Hoja de prueba del Plano vivo** (`presentacion/prueba-plano-vivo.html`): una hoja carta, con el estilo de `presentacion/prueba-blister3.html`, para que un técnico pruebe el buscador junto al tablero de la MS235, la ML642 o el Stick Pack. Cinco pruebas: buscar una sigla que esté viendo, encontrarla en el tablero, seguir un cable, hacer una revisión paso a paso, leer el código del repuesto. Por prueba: ¿coincide?, ¿se entiende?, ¿qué falta? Arriba, recordar que con el tablero abierto trabaja solo personal autorizado. QR como SVG y leído con un lector.

Sexta entrega. Rama nueva: `chatgpt/sexta-entrega`, creada desde `master` actualizado. Un commit por tarea o por parte, en este orden:

- [x] **20. Etiquetas y prueba para las dos máquinas nuevas** (`presentacion/etiquetas-tablero-2.html` y `presentacion/prueba-plano-vivo.html`): etiquetas de la Blister 3 (https://theo272004.github.io/equipos-repuestos/manuales/electrico/index.html#blister3/hoja/%2B998%2F2) y la FX30 (https://theo272004.github.io/equipos-repuestos/manuales/electrico/index.html#fx30), con el mismo estilo de `etiquetas-tablero.html`. En la hoja de prueba, sumar las dos máquinas a la lista de equipos. Debe seguir cabiendo en una hoja carta y los QR se leen con un lector.
- [x] **21. Revisar el Plano vivo de la Blister 3 y la FX30** (`docs/revision-plano-vivo.md`): abrir https://theo272004.github.io/equipos-repuestos/manuales/electrico/index.html#blister3 y `#fx30` a 360 de ancho y en escritorio. Recorrer las fallas de la portada y 20 aparatos por máquina, con «Revisar paso a paso» hasta el final. Comparar con el PDF lo que dice cada uno. Tabla: máquina, aparato, qué dice la app, qué dice el plano, qué corregir, grave o detalle. No tocar el código.
- [x] **22. Bornes de la Blister 3** (`docs/transcripcion/blister3.json`, campo `w`): en los 61 circuitos las líneas pasan por bornes con número, por ejemplo `-X1.1a 062.01` en la hoja +062/1. Por cada línea que llegue a un borne: `n` con el número del borne (`062.01`), `s` con los tramos, `b` con `["X1.1a", "062.01"]` y `c` con los aparatos que toca. Empezar por +062/1, +100/1, +021/1, +021/2 y +020/1 a +020/3, y mirar cada hoja con los tramos pintados encima. Si funciona bien en esas siete, seguir con las demás. No cambiar los otros campos.
- [x] **23. Lo que le falta al plano de la Blister 3** (`docs/blister3-plano-faltante.md`): una página lista para enviar a Uhlmann, en español e inglés, pidiendo las hojas +1000/1 a +1000/9, las listas de materiales S_1 y S_2 y el plano neumático +2003, con el número de pedido 0591812. Decir para qué sirve cada una. Sin nombres ni teléfonos.

Séptima entrega. Rama nueva: `chatgpt/septima-entrega`, creada desde `master` actualizado. Un commit por tarea, en este orden:

- [ ] **24. Volver a mirar el 3D de la Blister 3** (agregar al final de `docs/revision-blister3-3d.md` una sección «Segunda vuelta»): ahora `#recorre` tiene 14 paradas y `#sella` tiene 7 pasos. Revisar https://theo272004.github.io/equipos-repuestos/manuales/blister3/guia/index.html#recorre/1, `#funciona/1` y `#sella/1` a 360 de ancho y en escritorio. Para cada una de las 13 graves: resuelta, a medias o sigue igual, y por qué. Anotar lo nuevo que no coincida con la figura. Mirar también con movimiento, sobre todo el canal vibrador y el blíster malo que sale por la pala. No tocar el código.
- [ ] **25. Volver a mirar el Plano vivo** (sección «Segunda vuelta» en `docs/revision-plano-vivo.md`): repetir los aparatos que salieron graves, en todas las respuestas posibles y no solo la primera. En la Blister 3, tocar 20 bornes y comparar lo que se enciende y los aparatos que nombra con la hoja del PDF. No tocar el código.
- [ ] **26. Mantenimiento de la Blister 3** (`docs/transcripcion/blister3-mantenimiento.json` y `.md`): sacar del manual de manejo todas las tareas de limpieza, mantenimiento y lubricación. Por tarea: `{ "p": página del PDF, "estacion", "que", "cada": "tal como lo escribe el manual", "con": "lubricante o herramienta", "seguridad" }`. Solo lo que diga el manual; lo que falte, `"duda"`. Cotejar 20 al azar contra el PDF.
- [ ] **27. Inglés del tablero eléctrico** (`docs/ingles/tablero.md`): 40 palabras y 20 frases para hablar de sensores, relés, bornes y fallas, con traducción y pronunciación sencilla, y 2 diálogos cortos. Nivel A2 a B1, con el mismo formato de `docs/ingles/blister.md`. Diálogos inventados y marcados como ejercicio.

`manuales/blister3/guia/`, `manuales/integra320/guia/`, `manuales/ms235/guia/`, `manuales/motor3d/`, `manuales/electrico/` y `manuales/repuestos/` las mantiene Claude: no tocar esas carpetas.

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
