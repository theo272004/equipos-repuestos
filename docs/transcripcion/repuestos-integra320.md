# Integra320 · Catálogo de repuestos

[Catálogo de origen](../../manuales/integra320/Integra320-piezas-de-recambio.pdf) · [Posiciones en JSON](repuestos-integra320.json)

| Medida | Total |
|---|---:|
| Láminas con referencias | 403 |
| Rótulos de piezas y subgrupos | 2792 |
| Códigos distintos en los rótulos | 2129 |
| Códigos distintos de conjunto en los despieces | 381 |

Las páginas 18 a 20 muestran el índice gráfico, con 37 referencias. En estas vistas se conserva el número de página impreso y se marca el conjunto como «por confirmar» porque no hay un cajetín de conjunto. La página 19 dice `4A60303220` sin M inicial. Se mantuvo esa lectura.

Los despieces ocupan las páginas 23 a 422. Se conservaron las dos notaciones de hoja del catálogo, por ejemplo `1.1` y `1 - 1`. La extracción de texto se complementó con la lectura de los rótulos dibujados en las páginas 98, 238, 257, 302, 387, 400 y 401. Las inscripciones sobre las piezas en las vistas 303 y 305 no se contaron como llamadas adicionales.

Los centros se miden en puntos desde la esquina superior izquierda de la página completa. El campo `t` identifica el grupo por el código del cajetín. Se conserva cada aparición en una posición distinta, incluidos números con ceros iniciales y referencias a otros conjuntos. El recuento excluye fechas, avisos, números de hoja y códigos de cajetín sin llamada en el dibujo. Las láminas no dan nombres de pieza junto a los códigos. Por eso se omite `d`.

## Cotejo visual

Se ordenaron los códigos distintos y se seleccionaron 30 sin reposición con `random.Random(4180017).sample` de Python. Para cada código se leyó el recorte centrado en la primera aparición registrada.

| Código | Página PDF | Conjunto | Hoja | x | y | Lectura en PDF |
|---|---:|---|---|---:|---:|---|
| `206070092` | 332 | M4A25402828 | 1.1 | 159.57 | 446.12 | `206070092` |
| `M4A22300631` | 315 | M4A22300630 | 1.1 | 484.22 | 427.66 | `M4A22300631` |
| `147150051` | 250 | M4M90101432 | 1.1 | 422.24 | 583.28 | `147150051` |
| `71P10356` | 76 | 71P1R049 | 1 - 1 | 456.27 | 640.98 | `71P10356` |
| `14717R161` | 96 | M4M2520055B | 1.1 | 115.29 | 365.07 | `14717R161` |
| `A92P510004` | 420 | 11616R013 | 1.1 | 419.94 | 653.12 | `A92P510004` |
| `206070148` | 150 | 10412R045 | 1.1 | 437.82 | 199.0 | `206070148` |
| `V851004010` | 59 | M4M18200914 | 1.1 | 497.84 | 386.83 | `V851004010` |
| `71P00001` | 79 | M4M25200555 | 1.1 | 471.21 | 477.75 | `71P00001` |
| `041120699` | 411 | M4G75203021 | 4.4 | 515.23 | 541.85 | `041120699` |
| `41515R004` | 231 | M4M65100382 | 1.1 | 517.66 | 212.26 | `41515R004` |
| `P870000014` | 265 | 41515R049 | 1.1 | 441.16 | 137.3 | `P870000014` |
| `C85997003019` | 88 | 20118R011 | 1.1 | 371.17 | 555.72 | `C85997003019` |
| `201100487` | 169 | 20613R051 | 1.1 | 455.06 | 454.15 | `201100487` |
| `C470021917` | 130 | 7103R087 | 1 - 1 | 394.83 | 103.26 | `C470021917` |
| `206180085` | 305 | M4A15202812 | 1.1 | 251.37 | 535.34 | `206180085` |
| `415150136` | 194 | M4M6010184E | 1.1 | 118.71 | 147.54 | `415150136` |
| `265130275` | 121 | 26513R027 | 1.1 | 438.58 | 423.28 | `265130275` |
| `147180032` | 102 | 20117R058 | 1.1 | 260.07 | 634.54 | `147180032` |
| `V820006012` | 403 | M4G75102321 | 1.1 | 184.11 | 708.08 | `V820006012` |
| `20112R060` | 184 | M4M60101842 | 1.1 | 274.97 | 571.06 | `20112R060` |
| `V861004006` | 318 | M4A22300632 | 1.1 | 118.96 | 327.05 | `V861004006` |
| `74960531` | 150 | 10412R045 | 1.1 | 350.5 | 683.97 | `74960531` |
| `A261078030` | 195 | 20112R073 | 1.1 | 326.53 | 597.55 | `A261078030` |
| `104110415` | 346 | M4A55102622 | 1.1 | 473.71 | 625.33 | `104110415` |
| `206100315` | 295 | M4M96101421 | 2.2 | 490.65 | 245.4 | `206100315` |
| `A261005030` | 395 | M4G18104815 | 1.1 | 245.31 | 479.8 | `A261005030` |
| `V830010050` | 194 | M4M6010184E | 1.1 | 290.09 | 166.83 | `V830010050` |
| `A658120606` | 405 | M4G75102325 | 1.1 | 358.77 | 686.34 | `A658120606` |
| `C021000028` | 151 | 10413R069 | 1.1 | 390.84 | 273.32 | `C021000028` |

Resultado del cotejo visual de Integra320: las 30 referencias se leen en la posición indicada.
