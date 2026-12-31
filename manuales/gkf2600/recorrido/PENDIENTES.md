# Bosch GKF 2600 · Estado de la reconstrucción

El visor se abre en [comparación](https://theo272004.github.io/equipos-repuestos/manuales/gkf2600/recorrido/#comparar). El video incluye una práctica de seis escenas sobre puntos de contacto. El [informe](GKF2600_Comparacion.pdf) muestra el plano y el modelo por separado y superpuestos, en 18 páginas.

## Descarga de conformes · 10 y 11

- **Hecho.** El desvío curvo con nueve canales, la guía con rampa y la canaleta en V siguen el corte de la página 81 y las láminas 117 y 159. El [visor de choques](https://theo272004.github.io/equipos-repuestos/manuales/gkf2600/recorrido/?v=rechazo1#choques) y las tomas del video usan la misma simulación.
- **Corregido.** Antes la cápsula recibía un impulso lateral impuesto al soltarse, de 0 a unos 390 u/s en un cuadro, porque el desvío era una pared recta. Ahora gira solo por contacto. comprobar_lote.py vigila que no vuelva a pasar.
- **Para contrastar en planta.** Formato instalado, radio del desvío, altura de la rampa, ancho y pendiente de la canaleta. Una grabación en cámara lenta desde fuera, con las protecciones puestas, sirve para medir la velocidad del expulsor, el giro y si las dos filas salen a la vez. Incluir una referencia de escala y anotar los cuadros por segundo.
- **Resto del equipo.** El cálculo de choques abarca la descarga de conformes y el rechazo. Alimentación, vacío, cierre, dosificación y limpieza son movimientos didácticos: respetan los contactos dibujados, pero no calculan fuerzas ni aire.

## Rechazo · 7

- **Hecho.** Simulación con botadores, choques y campo de aire en el visor y en el [video](GKF2600_Rechazo.mp4), con comprobar_rechazo.py como control.
- **Corregido.** El estribo atravesaba el árbol del segmento inferior al subir. Su reposo sube 18 u y la carrera baja de 22,7 a 12,5 u. La entrada del embudo se recortó 0,4 u para librar el brazo.
- **Sin resolver.** Con el estribo quieto, el barrido del giro de la torreta todavía muestra contacto entre el segmento inferior y el estribo. No se representa en el visor. Hace falta la altura real y el momento en que se mueve cada pieza.
- **Para medir en planta, con la máquina aislada.** Altura de los botadores en reposo y arriba, diámetro interior del conducto y rectitud de cada botador. Con el equipo en marcha y las protecciones puestas, depresión o caudal de la aspiradora.
- **Corte 2D y anexo PDF.** El corte animado sigue siendo un esquema. Las láminas del PDF no se regeneraron por el recorte de 0,4 u.

## Revisión anterior del cierre

- **Estación 9.** Placa de cierre, árbol, guía bajo la mesa, escuadra, poste, presostato y cabezal de sensores rehechos sobre las páginas 107 y 109 del catálogo. Los empujadores salen de la página 111, que es de un modelo anterior, así que su forma es aproximada.

## Entregado en la revisión de contacto y uso

- **Estaciones 10 y 11.** Reconstruida una canaleta en V con tapa ranurada, barra y boca (C117). Añadidas las dos filas de expulsión, placas guía, pies, bloque portacasquillos, carriles y bielas (C113), guías por estación (C159) y regletas, sensores y resortes como variante consultable en C115.
- **Altura provisional.** Para evitar que la placa guía atraviese el segmento inferior, la cara superior se representa en z=30,9 u, frente al intradós del segmento en z=31,6 u. Se conserva la lectura aparente de 36 u para contrastarla con una medida instalada. El resto de la máquina conserva sus referencias de montaje.
- **Cierre y expulsión.** El anexo del informe compara las estaciones 9, 10 y 11 con sus láminas. El video incorpora capítulos sobre contacto y muestra la canaleta compartida y la geometría de cierre actualizada.
- **Visor.** Controles visibles de cámara, punto de contacto con pausa y regreso al paso previo con el tiempo conservado. Caso separado para el roce hipotético de un botador.
- **Estación 9.** La curva oculta de la manguera, la pieza en Y, el mando de apriete y el frente del poste quedan para comprobación con vistas de planta. El perfil de los empujadores procede de C111.

Medidas ya tomadas, para no repetirlas (1 u ≈ 2,727 mm, estimado):

| Dato | Valor |
| --- | --- |
| Cámara de C113 y C117 | azimut 8,5; vista montada a 2,147 px/u; detalle de C113 a 8,589 px/u y de C117 a 4,295 px/u |
| Eje de la torreta, z=0, vista montada | C113 (5821, 2996,6) y C117 (3821, 1949,6) |
| Hilera de cada estación | la 10 expulsa la exterior (y≈102,75) y la 11 la interior (y≈97,25), 9 cápsulas cada una |
| Placas guía | espesor ≈3,1 u, las dos a la misma altura |
| Pies | a ≈122,7 u del eje, base en z entre −10 y −13 u, ≈40 u de alto hasta el hombro |
| Hueco entre placa guía y guía de cápsulas (página 159) | ≈14,8 u |

## Ajuste de contactos en el movimiento

- Corregidos el empuje, la retirada del expulsor, el giro y el apoyo en la salida. Se detectaron y corrigieron interferencias en el desvío y la garganta del modelo.
- Queda pendiente medir las carreras, el perfil de la guía por formato y las dimensiones reales de la caída. Las pruebas verifican la geometría representada y no se usan para ajustes de planta.

## Resuelto en la revisión anterior

- **Estación 7.** Embudo, cubierta, corredera, biela, escuadra, rodamiento y manguera rehechos sobre las páginas 103 y 105 del catálogo. El estribo estaba girado 180° y el embudo quedaba del lado de la torreta. Ya está corregido.
- **Estación 5.** Disco, brida, correderas, cubierta, guía, campanas y punzones rehechos sobre las páginas 79, 92, 94, 96 y 191. Los grupos de punzones estaban demasiado cerca del centro del disco y se corrigió su escala.
- **Máquina completa.** La torreta queda descentrada y girada en la mesa, como la dibuja la página 94.

## Resuelto antes

- **Estribo 8-104-308-177.** Base, esquinas y tope lateral corregidos sobre la página 105 del PDF del catálogo.
- **Torreta.** Segmentos con esquinas redondeadas, soportes con escotadura, columnas con cabeza abombada, correderas inferiores, árboles radiales, plato con sus taladros y caja con orejas y extremo circular, según la página 155.
- **Seis centros sin correspondencia.** Cuatro correspondían a alojamientos con un vástago dibujado dentro. El lector ahora usa el contorno exterior. De 306 centros se leen 302. Los otros cuatro (3·9·A, 3·9·B, 8·1·A y 11·9·B) están tapados o unidos a otro trazo en la lámina, y no se pueden leer ahí.
- **Exterior.** Zócalo alineado con la mesa, pestañas de la cubierta, bocas, boca inferior, tiradores, rejilla del armario, panel y apoyos, según la página 66 del manual.

## Se puede continuar con los documentos

1. **Accionamiento de la estación 5**. Lo actual es una aproximación desde la página 42. Faltan el perfil de las levas, la correa y las profundidades.
2. **Depósito y tornillo de polvo**. Están en su eje, pero su forma es aproximada.
3. **Resto del ciclo**. Repetir la superposición en alimentación, vacío y transmisión.
4. **Detalles menores**. Chavetero del eje, anillos bajo el plato, tuercas de la caja y herrajes del exterior.

## Cierre · 9, en la guía viva

- **Hecho.** El cuerpo sube por contacto con el empujador y el cabezal baja 5,9 u hasta dejar 0,5 mm sobre la cápsula cerrada (manual, 499). Se puede variar la altura del empujador y ver la cápsula larga o aplastada.
- **Falta.** La fuerza de cierre no se calcula: no hay datos de rozamiento ni de rigidez de la cápsula. En el visor técnico el cabezal sigue en el punto alto de su reglaje.
- **Para medir.** Lectura de las dos escalas de la estación con el formato instalado.

## Separación · 1 y 2, en la guía viva

- **Hecho.** Se añadieron los pasadores de separación, que acompañan el cuerpo y salen antes del giro (manual, 73, 394 y 395), y un control que muestra poco y demasiado vacío (396). El visor técnico todavía no los tiene.
- **Para anotar en planta.** Número del cabezal digital y vacío real con el formato instalado. Con la página 394 se comprueba si corresponden al tamaño de cápsula.

## Visto en las fotos de planta (29/12/2026)

- **Coincide.** Orden de las doce posiciones, segmentos de 2 × 9 huecos, 4, 6 y 8 sin equipo de llenado, tapa ranurada en la salida y cabezal de la 9 con manguera lateral.
- **Agregado a la [guía viva](../guia/README.md), sin medir.** Cabezas claras y sellos rojos de las columnas, tapa central, caja de la estación 3 y collar rojo de la tolva. El modelo Blender y el visor técnico todavía no los tienen.
- **Distinto.** La entrada 1 y 2 lleva una cubierta de lámina recta y frentes ranurados donde el modelo muestra dos depósitos cilíndricos. La tolva es facetada, no cónica. Hacen falta fotos de frente y una medida para rehacerlas.

## Hay que verlo en la máquina

1. **Vástago del alojamiento 9·B**. Comprobar si existe en los segmentos superiores instalados y para qué sirve. La lista no lo identifica.
2. **Estaciones 10 y 11**. Confirmar la variante instalada, las guías, la expulsión individual y los sensores.
3. **Botadores del estribo**. El reporte de roce no identifica qué botador se dobló ni la causa.
4. **Cotas**. Medir el paso entre alojamientos (se espera cerca de 15 mm), la distancia del centro del disco a un grupo de punzones (cerca de 170 mm) y la distancia entre el eje de la torreta y el del disco (cerca de 498 mm). Si las tres coinciden, el modelo tiene escala.
5. **Corredera de dosificación**. Leer el grabado. La lámina 191 da 8-104-307-909 para polvo y la lista trae 8-104-307-911, que en la lámina es para pellets de tamaño 1.
6. **Orientación de la torreta**. Corregida el 30/12/2026 con el plano de emplazamiento (manual, 51) y C94: dosificación atrás y salida al frente, en la guía y en el visor. El video GKF2600_Recorrido.mp4 es anterior al cambio y hay que revisar sus tomas con cabina. Una foto de frente con la pantalla, del 30/12/2026, muestra el mismo orden de estaciones. La tolva se rehízo en la guía con esa foto: cono grande con tapa, unos 17 litros como pide el plano, y la boca del techo cae sobre su tapa. El visor técnico conserva el embudo anterior. En la misma foto los depósitos de cápsulas son un cajón recto con ranuras y no dos tambores: falta una foto de cerca con medidas. Contraste con las [fotos de planta](../../../assets/gkf2600/fotos/general.jpg): desde la puerta por la que se tomaron, la 9 queda al frente, la 7 a la derecha y la 10 y 11 a la izquierda. Coincide con la página 67. Faltan las otras puertas.
7. **Separación del embudo** y el segmento superior, y posición del segundo pasador Ø6.
8. **Carreras y sincronización** de la estación 5 y de las levas. Las opciones de fábrica de la serie 745632 ya están leídas en las páginas 15 a 17 del manual (ver la ficha del equipo, pestaña Documentos). Confirmar solo si algo cambió después de la entrega.

## Criterio de aceptación

Mantener la etiqueta «geometría pendiente de verificar» hasta contar con cotas o CAD OEM y comprobar vistas independientes. La coincidencia en una proyección usada para ajustar el modelo no valida dimensiones, profundidades ocultas, tolerancias ni movimientos. Actualizar el modelo fuente, el GLB, las comparaciones y las tomas del video juntos.

## Cuadre del disco dosificador · para confirmar en planta

- Al montar después de cambiar rodamientos, los pasadores no caían. La [guía](https://theo272004.github.io/equipos-repuestos/manuales/gkf2600/guia/#cuadrar/8) explica el cuadre de la página 420. Falta saber qué lo resolvió.
- Preguntas abiertas: si los seis tornillos alcanzan a compensar el giro o hay que mover la correa.
- Falta la foto de los pasadores puestos y la del separador de producto.
- Las piezas montadas el 31/12/2026 dicen «2» y las correderas 8-104-307-912. El catálogo da para el tamaño 2 los pasadores 8-104-233-815 y tornillos M8×26 (pág. 183).
- El visor técnico conserva las columnas y la base anteriores, sin camisa ni anillo de apoyo.
- El disco de planta es **ajustable** (dicho en planta, sin certeza total). Lo respalda el catálogo: 1.3.5 a 1.3.8 solo traen discos ajustables, tamaños 0 a 3, con regulación eléctrica (1.2.5 y 1.2.6). El pistón 1.3.9 sirve también para un disco fijo de tamaño 1: falta saber si lo tienen.
- Falta leer las medidas grabadas en los discos y comparar con la página 445 (tamaño 2: 11,7 mm abajo, 4 mm arriba, altura de 15,7 a 19,3 mm).
