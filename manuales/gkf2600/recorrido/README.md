# Bosch GKF 2600 · Seguimiento de una cápsula

[Abrir el visor](https://theo272004.github.io/equipos-repuestos/manuales/gkf2600/recorrido/) · [Informe de comparación](GKF2600_Comparacion.pdf) · [Video narrado](https://theo272004.github.io/equipos-repuestos/manuales/gkf2600/recorrido/GKF2600_Recorrido.mp4) · [Subtítulos en español](GKF2600_Recorrido.srt) · [Modelo Blender](GKF2600.blend) · [Correspondencias](Correspondencias.csv)

Esta carpeta es autónoma. Los PDF de Bosch están en la carpeta superior. La versión modular se abre con un servidor HTTP y se puede empaquetar para uso sin conexión con Python 3 mediante `python empacar.py`.

Serie Bosch 745632 · Equipo de planta 17333005 · Sede 4

## Superposición y comprobación

Desde el inicio pulsa **Superponer plano y 3D**. El selector superior permite cambiar de conjunto. Arrastra el control hasta el extremo izquierdo para ver la geometría sola y hasta el derecho para ver el documento. En el centro, el trazo ocre representa la proyección 3D y el negro corresponde al original Bosch. Prueba **En paralelo** para separar ambas vistas. La rueda, el pellizco o los botones de ampliación mantienen las dos capas registradas. Arrastra el dibujo ampliado para recorrerlo y pulsa el porcentaje para volver al encuadre inicial.

| Vista | Referencia | Qué se contrastó |
|---|---|---|
| [Máquina](https://theo272004.github.io/equipos-repuestos/manuales/gkf2600/recorrido/#comparar) | Manual, PDF 66 | Contornos del bastidor, puertas, armario, panel, apoyos, asas y bocas de la cubierta. Revisión visual. |
| [Torreta](https://theo272004.github.io/equipos-repuestos/manuales/gkf2600/recorrido/#comparar-torreta) | Catálogo, PDF 155 | Plato, caja de accionamiento, segmentos y sus orificios. Columnas, soportes con escotadura, correderas y vástagos se añadieron en esta revisión. Se pudieron cotejar 302 de los 306 centros evaluados. |
| [Estribo](https://theo272004.github.io/equipos-repuestos/manuales/gkf2600/recorrido/#comparar-estribo) | Catálogo, PDF 105 | Estribo 8-104-308-177, código 724002271. Se cotejaron los 18 centros de botadores y se corrigieron la base, el tope lateral y la orientación. |
| Estación 7 | Catálogo, PDF 103 y 105 | [Embudo](https://theo272004.github.io/equipos-repuestos/manuales/gkf2600/recorrido/#comparar-embudo), [estación montada](https://theo272004.github.io/equipos-repuestos/manuales/gkf2600/recorrido/#comparar-estacion7) y [biela con manguera](https://theo272004.github.io/equipos-repuestos/manuales/gkf2600/recorrido/#comparar-biela). |
| Estación 5 | Catálogo, PDF 79, 92, 94, 96 y 191 | [Guía de punzones](https://theo272004.github.io/equipos-repuestos/manuales/gkf2600/recorrido/#comparar-guia), [traspaso](https://theo272004.github.io/equipos-repuestos/manuales/gkf2600/recorrido/#comparar-traspaso), [compresión](https://theo272004.github.io/equipos-repuestos/manuales/gkf2600/recorrido/#comparar-compresion), [brida y correderas](https://theo272004.github.io/equipos-repuestos/manuales/gkf2600/recorrido/#comparar-correderas) y [cubierta](https://theo272004.github.io/equipos-repuestos/manuales/gkf2600/recorrido/#comparar-cubierta). En la cubierta se cotejaron 90 de 90 taladros y en las correderas 77 de 108. |
| Accionamiento de la estación 5 | Catálogo, PDF 42 | [Aproximación](https://theo272004.github.io/equipos-repuestos/manuales/gkf2600/recorrido/#comparar-accionamiento) a partir de una sola vista montada. No reproduce levas ni correa con exactitud. |
| Estación 9 | Catálogo, PDF 107, 109 y 111 | [Estación de cierre](https://theo272004.github.io/equipos-repuestos/manuales/gkf2600/recorrido/#comparar-cierre) y [cabezal de sensores](https://theo272004.github.io/equipos-repuestos/manuales/gkf2600/recorrido/#comparar-cabezal). Placa, árbol, guía bajo la mesa, escuadra, poste, presostato y cabezal. Revisión visual, sin cobertura medida. El video y el informe PDF aún no incluyen este cambio. |

El visor proyecta el mismo GLB que usa el recorrido. Solo cambia el encuadre de la cámara ortográfica. El dibujo se amplía con una escala uniforme. Las llamadas, guías de despiece y piezas que aparecen separadas en la lámina pueden verse únicamente en la capa documental. Quedan diferencias en herrajes del exterior, chavetero del eje, anillos bajo el plato y tuercas. Las posiciones aparentes del dibujo están sujetas a su proyección. Las transiciones entre posiciones son didácticas.

### Lectura del registro

[Registro de proyecciones](Registro_proyecciones.csv) contiene los centros en píxeles de las imágenes originales extraídas del catálogo (C105 de 6620 × 4676 y C155 de 9357 × 6613), con origen arriba a la izquierda. Columna e hilera son índices visuales del modelo. No identifican botadores averiados. En C155 se consideran las doce placas superiores y las cinco inferiores expuestas, 18 orificios por placa. En C105 se consideran los 18 botadores del estribo aislado. En C79 se leen los 90 taladros de la cubierta del disco y en C191 los 108 de las correderas. En C191 la columna central y otros trazos tapan 31 taladros.

Ejecuta `python comprobar_registro.py` con NumPy, SciPy y Pillow. El programa extrae los aros de la malla GLB, aplica la cámara de referencia y busca el centro de cada abertura de la imagen sin repetir coincidencias. Solo coteja centros detectables dentro de cinco píxeles. En el alojamiento 9·B de cada segmento superior la lámina dibuja un vástago y el programa usa el contorno exterior del aro. Cuatro aros quedan sin leer porque otra pieza los tapa o su trazo se une al borde de la placa. El error cuadrático medio de los centros asociados, expresado como raíz de la media de las distancias al cuadrado, es 0,569 px para C155, 0,603 px para C105, 0,875 px para C79 y 1,005 px para C191. Son residuos de ajuste de las mismas láminas usadas como referencia. No validan cotas, forma completa, tolerancias ni condición física de la máquina. Véase la advertencia del manual en la página 25.

### Coincidencia de los trazos

`python cobertura_registro.py` compara las capturas de cada capa con una tolerancia de cuatro píxeles. La primera cifra es la parte de los trazos del modelo que cae sobre el plano. La segunda es la parte del plano que el modelo reproduce y no puede llegar al 100 % porque la lámina incluye llamadas, guías y piezas sueltas.

| Vista | Modelo sobre el plano, antes → ahora | Plano presente en el modelo, antes → ahora |
|---|---|---|
| Máquina (M66) | 88,3 % → 95,5 % | 73,2 % → 78,0 % |
| Torreta (C155) | 76,5 % → 97,2 % | 64,6 % → 85,2 % |
| Estribo (C105) | 99,2 % → 95,8 % | 77,6 % → 63,8 % |

El estribo baja porque el encuadre ahora incluye parte del embudo y porque el modelo dibuja el extremo del brazo que en la lámina queda tapado. Las vistas nuevas no tienen valor anterior.

| Vista nueva | Modelo sobre el plano | Plano presente en el modelo |
|---|---|---|
| Embudo (C105) | 68,0 % | 40,3 % |
| Estación 7 montada (C105) | 86,1 % | 45,4 % |
| Biela y manguera (C103) | 88,1 % | 54,9 % |
| Guía de punzones (C92) | 94,5 % | 54,8 % |
| Traspaso (C94) | 96,4 % | 68,2 % |
| Compresión (C96) | 93,4 % | 50,2 % |
| Brida y correderas (C191) | 94,1 % | 42,7 % |
| Cubierta del disco (C79) | 88,1 % | 44,1 % |
| Accionamiento (C42) | 37,7 % | 22,8 % |

El embudo queda en 68 % por el collarín interior supuesto y por un desfase pequeño en el faldón. El accionamiento es una aproximación.

### Correcciones en las estaciones 7 y 5

- **Estribo girado 180°.** La versión anterior lo montaba al revés, con el embudo del lado de la torreta. Los 18 botadores son simétricos y por eso la comparación aislada no lo delataba. La vista montada de C105 lo resuelve.
- **Escala de la estación 5.** Los seis grupos de punzones estaban a 48 unidades del centro del disco y ahora están a 62,35. El eje del disco pasó de 168,16 a 182,51 unidades del eje de la torreta.
- **Posición del proceso en el recinto.** Con la estación 5 en su tamaño, la cubierta salía por la puerta. La primera colocación (torreta girada 30°) dejaba la salida de cápsulas mirando al armario. Corregido el 30/12/2026: la mesa va a 45° de los ejes de la cabina, la dosificación queda atrás y la salida de las posiciones 10 y 11 al frente. Lo sostienen el plano de emplazamiento 8-104-324-207 (manual, página 51), que acota las bocas del techo, los bloques de 10 y 11 en la mesa de C94 y la boca de salida de la página 66. El centro de la torreta se tomó en el origen de esas cotas; medido sobre C94 cae a unos 4 cm. Ahora todo cabe en el recinto.

**Escala orientativa.** Si el paso entre alojamientos fuera de 15 mm, una unidad del modelo equivaldría a 2,73 mm. Los grupos de punzones quedarían a unos 170 mm del centro del disco y los dos ejes a unos 498 mm. Es una hipótesis hasta medir.

**Corredera de dosificación.** La lámina 191 asigna 8-104-307-909 para polvo, en todos los tamaños, y 8-104-307-911 para pellets de tamaño 1. La lista de la página 190 de esta máquina trae la 911, que es la que usa el visor. Confirmar el grabado de la pieza instalada antes de pedir.

Los taladros del plato de la torreta se midieron uno por uno sobre C155. Resultaron repartidos en circunferencias comunes y a medias estaciones, sin haber impuesto ese reparto. Es un indicio a favor de la cámara calculada, no una validación de cotas.

**Vástago del alojamiento 9·B.** C155 dibuja en cada segmento superior un vástago de punta redonda que asoma por debajo. La lista de la página 154 no lo identifica. La Pos. 3 de esa lámina, 8-108-219-740, es un perno escalonado de otro diámetro. El modelo lo muestra como «Vástago sin identificar» y el recorrido lo omite.

## Cómo empezar

Abre GKF2600_Recorrido.html en un navegador moderno con WebGL 2 y admite la reproducción al elegir una ruta. El archivo incluye el modelo, la narración en español, los datos de repuestos y las láminas. En la versión modular de este paquete, consulta la sección de edición al final.

- **Llenado y salida.** La primera línea se alimenta en la posición 1 y se descarga en la 10. La segunda se alimenta en la 2 y se descarga en la 11. Cuando sale la cápsula que seguimos, la explicación continúa con su alojamiento vacío hasta la 12.
- **La cápsula no se abre.** La cápsula entera queda en el segmento superior. El botador la eleva y la aspiración la retira en la posición 7. Desde la introducción puedes saltar directamente al momento de la separación fallida.
- **Falta el cuerpo al cerrar.** El ejemplo parte de una ausencia observada en la posición 9. Se ilustra la detección durante el cierre y la retirada en la 12 sin atribuir una causa al faltante.
- **Faltantes repetidos.** En la explicación de los pasadores de exploración pulsa «¿Y si el faltante se repite?». El complemento del visor explica la actuación del ASB sobre la pista del almacén, según las páginas 17 y 72 del manual.

**Navegación.** «Ir a un paso» abre un índice. En el recorrido, «Paso» vuelve a abrirlo. Usa la barra para recorrer la acción, el icono de repetición para verla de nuevo, el altavoz para silenciar la voz y el selector para cambiar la velocidad. También puedes pulsar las flechas del teclado. La coma y el punto desplazan el tiempo en incrementos de 1/24 de segundo al pausar. Para estudiar la pieza, alterna entre «Corte animado», «3D» y «Plano Bosch». En la vista 3D arrastra para girar. Usa «+», «−» y «Centrar» para encuadrar el conjunto. «Ver contacto en el corte» pausa la escena en el punto de apoyo. «Ver piezas» lleva al conjunto. «Volver al paso» o Atrás del navegador recupera el mismo paso y el tiempo pausado.

**Qué significa el ámbar.** Identifica la cápsula que seguimos y ayuda a distinguirla a través de las superficies. En dosificación se sigue temporalmente la dosis. El esquema de cinco compresiones despliega en línea el recorrido por el disco. Las velocidades, las separaciones gráficas y la profundidad de las carreras no sirven para ajustar la máquina.

**Video.** GKF2600_Recorrido.mp4 incluye una pista de subtítulos en español. Después de las prioridades de inspección hay seis cortes en cámara lenta para observar apoyos, empuje, aspiración y roce ilustrativo. La primera parte recorre el ciclo completo. Desde 05:49 se ve la falta de separación y desde 07:32 el faltante en el cierre. El video reúne los tres casos sin repetir los pasos comunes y combina las secciones didácticas con tomas del modelo del visor. A partir de 08:37 se presentan las siete prioridades de inspección. El último paso de cada ruta ofrece acceso al plan y a las fichas. La explicación opcional del ASB está en el visor.

## Explorar la máquina y los repuestos

1. Elige «Explorar máquina» en la parte superior. Pulsa el recinto de producción y después el 7. La rueda o dos dedos amplían el dibujo. Arrastra para desplazarlo. «Ver proceso» abre el recorrido de la estación seleccionada. Si llegaste desde el recorrido, «Volver al paso» recupera tu posición y permite continuar.
2. Toca el estribo o su nombre. La ficha muestra el OEM 8-104-308-177, código interno 724002271 y el vínculo con el grupo 8-104-322-024. «Ver fila original Bosch» abre la lista de la página 104 del PDF y marca el renglón. «Volver al despiece» recupera el detalle de la página 105.
3. En la misma ficha elige «Aislar pieza en 3D». Gira con el ratón o con el dedo. «Comparar» presenta el original a la izquierda y la reconstrucción a la derecha. En teléfono se apilan. Pulsa «Superponer» y mueve el control para alternar entre ambos. «Montar» vuelve al conjunto. La comparación también está disponible desde la máquina completa y la torreta en 3D.
4. Abre «Piezas». Puedes escribir un nombre Bosch, una descripción de almacén, un código, un sistema, «desgaste» o «recambio». El catálogo ordena los resultados por nombre y prioriza el conjunto abierto cuando no hay texto de búsqueda. «Equipo» consulta los registros del plan y «Por sistema» las fichas de repuesto de planta.
5. En «Inspección», abre una prioridad y despliega el reporte con fecha para contrastar la descripción original. «Estado según el registro» conserva las ocho zonas y fechas de la ficha. «GKF 2600» vuelve al inicio.

## Documentos y trazabilidad

- Manual en español. La máquina y la distribución se extrajeron de las páginas 66 y 67. El visor conserva 27 páginas o figuras vectoriales. Las páginas 15 a 17 distinguen la dotación de fábrica. Las posiciones 4, 6 y 8 quedan libres en esta configuración. Los módulos opcionales se estudian en las láminas del manual.
- Catálogo Bosch 8100745632, versión 1.0 del 18/06/2018. Se incluyeron 78 láminas de despiece, 111 páginas de listas y la introducción de la página 2. El número de página del PDF se cuenta desde la portada. La numeración impresa de los despieces es dos unidades menor. M indica manual y C indica catálogo.
- La matriz Correspondencias.csv vincula 628 renglones de la lista y seis llamadas individuales del dibujo C105 con sus grupos. Hay 502 referencias distintas al contar esas llamadas adicionales. Las cantidades corresponden a la lista de cada grupo. No deben sumarse a través de variantes. La columna ABC Bosch conserva A para desgaste y B para recambio. Una celda vacía indica que no se extrajo una letra en ese renglón.
- Equipos y Repuestos, ficha gkf2600 de machines-data.js. Se conservan 60 fichas con su función y criticidad. El registro equipos.js aporta 37 líneas de plan para 32 códigos distintos, con corte al 08/10/2026. La ficha equipo.md y mtto-data.js aportan las zonas y 57 reportes. La asociación de reportes con las prioridades de inspección es una revisión técnica del contenido.
- El cruce con el maestro RE356R del 05/10/2026 y el plan permitió asociar 25 referencias OEM a códigos internos. Nueve de esos códigos figuran en el plan del equipo con saldo al corte. El maestro por sí solo no acredita existencias. Consultar el saldo vigente antes de programar una intervención.

## Cierre y expulsión

- En el cierre, la carga pasa del pasador al cuerpo y de la tapa al contrasoporte. El corte muestra dónde se interrumpe esa cadena si falta el cuerpo.
- C113, C117 y C159 documentan dos hileras de nueve árboles con guías y una sola canaleta. El modelo muestra el perfil de formato CS 0 como referencia. Al abrir C115 en 3D se añaden las piezas de la variante individual mientras se consulta esa lámina.
- El [ejemplo de roce](https://theo272004.github.io/equipos-repuestos/manuales/gkf2600/recorrido/#roce) compara un botador centrado y otro desviado. La marca ocre aparece cuando la punta toca el borde en el corte.
- Los recorridos gráficos mantienen relaciones de apoyo y un orden de movimiento. Sus tiempos, fuerzas, holguras y fricción no corresponden a valores medidos.

## Descarga en 3D y verificación de contactos

[Estudiar la descarga](https://theo272004.github.io/equipos-repuestos/manuales/gkf2600/recorrido/?v=rechazo1#choques) · [Video de las dos hileras](GKF2600_Choques.mp4)

**Uso.** «Choques en 3D» abre la posición 10. La cámara comienza en corte junto a la cápsula de tapa ámbar. «Vista general» muestra las dos filas y «Seguir cápsula» recupera el acercamiento. «Pausar en el choque» centra un contacto entre las dos hileras. Para ver cómo cambia el giro, retrocede un poco con la barra y reproduce a 0,5×. Fuera del deslizador, la coma y el punto retroceden y avanzan 1/60 s del recorrido. La posición 11 muestra la misma descarga desde otra cápsula.

**Alcance.** La referencia funcional es la página 81 del manual. El desvío curvo con un canal por cápsula, la rampa de la guía y la canaleta en V se basan en ese corte y en las páginas 113, 117 y 159 del catálogo. El radio y las alturas son lecturas de dibujo, no cotas.

**Qué hace girar la cápsula.** El pasador la eleva guiada hasta 11,7 u de carrera sobre el contacto. Desde ahí es un cuerpo libre con la misma velocidad del pasador, sin impulso lateral ni giro añadidos. La tapa toca el desvío curvo y ese contacto la inclina hacia la rampa. Rapier integra dieciocho sólidos con gravedad, rotación, fricción, restitución y detección continua de colisiones. Cada sólido usa dos envolventes unidas y las superficies fijas se leen del GLB. El desvío se muestra translúcido en el visor, y el video omite la tapa ranurada y corta el conjunto por el eje de la cápsula.

**Qué sigue siendo hipótesis.** La velocidad y la carrera del pasador, la sincronía de ambas filas, la escala, la masa y los coeficientes de contacto. Con cuatro combinaciones de velocidad, carrera y espera del pasador salieron las 18 cápsulas. No se han medido fuerzas de impacto. Las trayectorias están precalculadas para poder retroceder y repetir el mismo choque. «La segunda línea descarga» usa el mismo cálculo con una sola cápsula. El rechazo de la posición 7 tiene su propio cálculo. Las demás estaciones conservan sus movimientos didácticos.

**Reproducción técnica.** En esta carpeta, con Node.js, Python, NumPy y SciPy disponibles, ejecutar

~~~sh
npm install --prefix /tmp/gkf-rapier --no-audit --no-fund @dimforge/rapier3d-compat@0.19.3
NODE_PATH=/tmp/gkf-rapier/node_modules node generar_fisica.cjs
python comprobar_lote.py
python montar.py
~~~

El cálculo usa 9.600 pasos por segundo simulado y guarda 651 poses por cápsula. comprobar_lote.py revisa la continuidad de velocidad al terminar la guía, que las 18 toquen el desvío, que la energía no crezca, la caída libre a la salida, las distancias a todas las piezas fijas y los 153 pares de cápsulas. El muestreo no certifica cada instante continuo ni la geometría de la máquina real.

**Video.** Para reproducir el montaje se requiere además ModernGL con EGL, Pillow, las fuentes Liberation Sans y FFmpeg. Usar como base el MP4 de la revisión 16d71de. Los dos capítulos de descarga y el ejercicio final usan el GLB y las poses de dinamica.js. Los nuevos planos tienen 30 fotogramas por segundo. El resto conserva la cadencia de origen.

~~~sh
git show 16d71de:manuales/gkf2600/recorrido/GKF2600_Recorrido.mp4 > /tmp/gkf-base.mp4
python filmar_lote.py /tmp/tomas-gkf
python montar_lote.py /tmp/gkf-base.mp4 /tmp/tomas-gkf
~~~

## Rechazo en 3D · posición 7

[Video del rechazo](GKF2600_Rechazo.mp4). En el visor, abrir «Expulsión de la cápsula entera» y elegir «Modelo 3D».

**Qué se calcula.** Quince tapas correctas y tres cápsulas sin separar. El botador sube y empuja; Rapier resuelve los choques con el embudo, la cubierta y los segmentos del GLB. El aire es un flujo potencial calculado con las paredes del modelo, y arrastra la cápsula según la velocidad relativa en siete puntos. No hay trayectorias dibujadas a mano ni impulsos añadidos.

**Altura de reposo del estribo.** El modelo anterior lo guardaba 18 u más abajo y al subir atravesaba el árbol del segmento inferior. El brazo en voladizo de C105 indica que trabaja por encima. Con las alturas del modelo, el reposo cabe entre 17,6 y 18,9 u sobre la pose anterior. Se usa 18, y la carrera queda en 12,5 u, unos 34 mm estimados. No es una cota de Bosch.

**Qué sigue siendo hipótesis.** El caudal, la carrera, los tiempos, la masa, la fricción y la escala. Se probaron cinco caudales. Con 300 y 400 m³/h salen las tres cápsulas; con 150, 200 y 250 solo la de la fila exterior en el tiempo simulado. Se eligió 300 porque las retira, no porque se haya medido. Equivale a unos 75 m/s en el conducto del modelo, un valor alto que puede indicar que la boca real es más cerrada o el paso mayor. La toma con la mitad del aire es un ejemplo de sensibilidad, no un diagnóstico. El escalón que retiene la tapa en el alojamiento se añadió al cálculo porque el GLB dibuja el taladro liso.

~~~sh
python generar_aire.py /tmp/aire.bin
NODE_PATH=/tmp/gkf-rapier/node_modules node generar_rechazo.cjs /tmp/aire.bin
python comprobar_rechazo.py /tmp/aire.bin
python filmar_rechazo.py /tmp/tomas-7 /tmp/aire.bin
git show fde8fe5:manuales/gkf2600/recorrido/GKF2600_Recorrido.mp4 > /tmp/gkf-base7.mp4
python montar_rechazo.py /tmp/gkf-base7.mp4 /tmp/tomas-7
~~~

comprobar_rechazo.py revisa penetraciones, el estribo contra las piezas fijas en toda la carrera, la salida del reposo sin saltos y que la aceleración en vuelo coincida con la gravedad y el aire recalculados aparte.

### Corte individual y referencia anterior

En las posiciones 10 y 11, el expulsor toca el fondo y sube axialmente con la cápsula. El giro comienza una vez libre el borde y el deslizamiento mantiene el apoyo en la pendiente. «Tapa translúcida» deja ver el tramo bajo la cubierta en la vista 3D. La separación y el tiempo del movimiento ilustran la secuencia del equipo. La fricción, la velocidad y la altura efectiva del desvío requieren datos de planta.

`python comprobar_salida.py` comprueba 1001 poses del corte animado. El modelo 3D lo cubre comprobar_lote.py. `python revisar_movimiento.py VIDEO MODELO_PIPER CARPETA_SALIDA` remonta las secuencias corregidas sobre la edición de 43 capítulos.

## Criterios de inspección

Priorizar rechazo en 7, expulsión en 10 y 11 y dosificación en 5. Después revisar cierre, alimentación, vacío y transmisión. Confirmar la versión, formato y equipo real. Aplicar los procedimientos de aislamiento de planta y mantener operativas las protecciones. La prioridad y los puntos de comprobación son orientativos. Ningún hallazgo autoriza sustituir una pieza sin verificarla.

- El reporte H20261203-2811 documenta botadores doblados y roce, sin precisar qué botador ni la causa. La ficha de zonas ya lo agrupa en rechazo. La asignación de la posición 7 sigue M67 y C104, pese a llamadas en alemán de C105 que mencionan Station 6.
- La lista C112 identifica el casquillo 8-108-100-311, mientras el dibujo C113 llama 8-108-139-351. La equivalencia queda pendiente.
- En C121, 8-104-237-405 y 8-104-237-406 corresponden a punzones de limpieza. El registro puede denominarlos pines de expulsión. Se conservan ambos nombres.

## Límites de la reconstrucción

El visor utiliza los trazos de los documentos para la lectura principal. Algunas piezas abren el conjunto completo cuando no se ha verificado la ubicación individual. El archivo de Blender y su exportación GLB comparten la misma geometría ilustrativa. Hay 57 referencias de la lista con malla seleccionable, varias piezas rotuladas solo en las láminas y otros elementos representados por conjunto. Las comparaciones usan una proyección ortográfica ajustada a cada lámina. No existe validación dimensional de caras ocultas, tolerancias, recorridos, sincronización o fijaciones. El movimiento sirve para estudiar relaciones generales. No usar para fabricación, reglaje, diagnóstico definitivo o sustitución automática.

## Edición

Los archivos de trabajo están en esta carpeta. Abre GKF2600.blend con Blender 5.3 o posterior. Los conjuntos están organizados en colecciones. Para iniciar el visor modular usa `python -m http.server 3000` en esa carpeta y visita `http://localhost:3000`. El 3D requiere WebGL 2. La licencia de Three.js está en lib/LICENSE.

- El texto de las rutas y la narración están en historia.js. Los audios de voz sintética se incluyen en voz. Las duraciones están en tiempos.js.
- cortes.js controla las secciones. seguimiento.js usa el modelo GLB para las tomas 3D. recorrido.js gestiona la reproducción, las rutas y la navegación.
- Ejecuta `python montar.py` tras editar los módulos para actualizar index.html y visor.js. Ejecuta `python empacar.py` para generar GKF2600_Recorrido.html en la carpeta superior. La versión autónoma usa DecompressionStream para los planos vectoriales.
- Los programas pelicula_guia.py, tomas.py, montar_video.py y cierre_video.py documentan el montaje del video en Linux con ffmpeg, Node.js, Python, Pillow, resvg-py, Playwright, Chromium y fuentes Liberation Sans. Para reproducir las tomas locales, el visor debe estar disponible en 127.0.0.1:3000. Los audios ya están generados. Las herramientas de renderizado se ejecutan por separado del visor. Puedes indicar la dirección del visor, incluida la barra final, con GKF_URL. Usa un directorio GKF_TOMAS vacío para obtener tomas nuevas tras cambiar el modelo.
- Para regenerar el modelo, ejecuta modelo.py con Blender o con el paquete bpy de Python. Para regenerar el informe, ejecuta comprobar_registro.py, capturas_registro.py e informe_registro.py en ese orden. Las capturas requieren Chromium con WebGL 2 y Playwright. El informe usa ReportLab y Liberation Sans.

Los datos de planta y las fuentes se incluyen para revisión técnica interna. El visor no se conecta al almacén ni modifica órdenes de trabajo.
