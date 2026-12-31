# Guía viva de la GKF 2600

[Abrir la guía](https://theo272004.github.io/equipos-repuestos/manuales/gkf2600/guia/)

Entrada sencilla a la máquina, pensada para el celular. Tiene tres caminos: **Cómo funciona** (9 pasos), **Me pasó algo** (fallas de turno) y **Montar y desmontar** (dosificador, disco y segmentos). El [recorrido técnico](../recorrido/README.md), con planos y piezas, sigue en su sitio.

## De dónde sale cada paso

- `pag` en `pasos.js` es la página del PDF `GKF2600-manual-instrucciones-es.pdf` que lo respalda. La guía abre esa página.
- «Ya pasó aquí» resume un reporte de la bitácora. El código está junto al texto.
- `alarmas.json` trae 211 fallas y mensajes de las páginas 303 a 362, sacados del PDF por `preparar.py`.

## Montar y desmontar

- `armar()` en `pasos.js` lleva la cuenta de lo que ya salió. En cada paso basta decir qué pieza `saca` o `mete`.
- El orden sigue las páginas 373 a 379. El cuadre sigue la 420: tornillos flojos, anillo guía en su punto más bajo, dos pasadores que caen por su peso, apretar y sacarlos.
- Son consejos de la guía y no del manual: numerar los bloques, apretar cruzado y, si los tornillos llegan al tope sin que cuadre, revisar el accionamiento. La pantalla lo dice en los tres casos.
- El largo y el lugar de los dos pasadores son ilustrativos, leídos en el dibujo de la 420. El giro del disco se exagera.
- El separador de producto no está en el modelo. Ese paso muestra la lámina del manual.
- El anillo de apoyo, el cubo con su eje y las dos columnas se midieron en fotos de planta del 31/12/2026 (no publicadas). Se recuperó la cámara de dos fotos con las correderas como regla; error medio de 8 píxeles sobre 2212. Las dos fotos difieren cerca de 1 unidad (1 u ≈ 2,7 mm, estimado).

| Pieza | Medida en el modelo (u) |
|---|---|
| Anillo de apoyo | radio 72,3; cuerpo de 14,6 a 33; bronce hasta 44,6. El borde interior y la mitad de las patas son estimados |
| Cubo del dosificador | brida de radio 24,6; tubo de radio 10,6 hasta 85,6 |
| Eje | radio 3,7; punta a 115,3 |
| Columnas | vástago de radio 9,6; cabeza de radio 11,1; a 113,7 del centro |
| Camisas | radio 25,7 arriba y 29 abajo; techo a 85,2. La altura del cambio es estimada |

## Lo que no se sabe

- El manual no trae la marca mecánica entre el disco dosificador y la torreta. La guía lo dice y remite al técnico que ya la ha puesto en planta. Falta fotografiarla.
- La falla 47 y la 91 piden un «desplazamiento de referencia» y remiten al capítulo 5. Ese capítulo no tiene un procedimiento con ese nombre; el más cercano es la puesta a cero (páginas 260 y 261).
- El reparto del tiempo dentro de cada paso es ilustrativo. El desfase del disco se exagera. El modelo tiene geometría estimada. Las cabezas, los sellos, la tapa central, la caja de exploración y el collar de la tolva se agregaron mirando las fotos de planta, sin medirlos.
- En el cierre, el cuerpo sube solo cuando el empujador lo toca y el tope queda a 0,5 mm de la cápsula cerrada (página 499). El control de altura exagera el recorrido y la deformación. En el modelo la cápsula asoma unos 2,6 mm del segmento y el manual pide 1 a 1,5: es error de la geometría estimada.
- La tolva de polvo sale de una foto de planta y de los 17 litros del plano de emplazamiento (página 51). Su altura y su diámetro son estimados.
- Los pasadores de separación siguen las páginas 73, 394 y 395: largo de 46 mm y punta bajo el fondo de la cápsula. El diámetro es estimado. En el control de vacío, cuántos huecos fallan y en qué orden es un ejemplo; no hay cálculo de aire.
- El rechazo de la 7 y la salida de la 10 y 11 usan el movimiento calculado del recorrido, con sus mismas hipótesis.
- Falta probarla en celulares reales y que un técnico de planta revise los textos.

## Archivos

| Archivo | Qué hace |
|---|---|
| `pasos.js` | Textos, fuentes y vista de cada paso |
| `maquina.js` | Escena 3D, movimiento y cámara |
| `fotos.js` | Fotos reales y dónde queda cada parada en ellas |
| `guia.js` | Pantallas, buscador de alarmas, rueda y voz del teléfono |
| `aligerar.mjs` | Pasa el modelo de 20 MB a 4 MB (`maquina.glb`) |
| `preparar.py` | Alarmas y páginas del manual |

Para probar: `python3 -m http.server` en la raíz del repositorio y abrir `/manuales/gkf2600/guia/`.

## Cómo se explica el montaje

- `haz` reemplaza el párrafo por acciones cortas. Con `sync` (segundos por acción) se encienden junto con la pieza (`luces`) y el nombre (`nombres`).
- `capas` separa el dosificador en orden de montaje; `numeros` pone el número sobre cada pieza.
- `tornillos` (`entran`, `flojos`, `aprietan`, `puestos`) mueve los seis tornillos del disco. Su radio se midió en la foto; el tamaño de la cabeza es estimado. El orden cruzado es consejo de la guía, no del manual.
- `corteP` dibuja el corte del pasador con el hueco del disco. Es un esquema, no está a escala.
- El disco ajustable se muestra en dos partes. Se hizo partiendo el disco del modelo, así que la parte de abajo es más gruesa que la real y la separación es esquemática. Las medidas verdaderas están en la página 445.
