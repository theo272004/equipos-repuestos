# Stick Pack · Catálogo de repuestos

[Catálogo de origen](../../manuales/stickpack/StickPack-S3240005-piezas-de-recambio.pdf) · [Posiciones en JSON](repuestos-stickpack.json)

| Medida | Total |
|---|---:|
| Láminas con referencias | 65 |
| Rótulos de piezas y subgrupos | 410 |
| Códigos distintos en los rótulos | 346 |
| Códigos distintos de conjunto en los despieces | 63 |

Se incluyeron las vistas generales de las páginas 19 y 20 y los despieces de la 23 a la 85. Las páginas 21 y 22 no tienen llamadas de piezas. En la página 20 se reunieron los fragmentos de texto en orden horizontal y se contó una sola vez el rótulo superpuesto S3A92400910.

Los centros se miden en puntos desde la esquina superior izquierda de la página completa. El campo `t` identifica el grupo por el código del cajetín. Se conserva cada aparición en una posición distinta, incluidos números con ceros iniciales y referencias a otros conjuntos. El recuento excluye fechas, avisos, números de hoja y códigos de cajetín sin llamada en el dibujo. Las láminas no dan nombres de pieza junto a los códigos. Por eso se omite `d`.

## Cotejo visual

Se ordenaron los códigos distintos y se seleccionaron 30 sin reposición con `random.Random(3240005).sample` de Python. Para cada código se leyó el recorte centrado en la primera aparición registrada.

| Código | Página PDF | Conjunto | Hoja | x | y | Lectura en PDF |
|---|---:|---|---|---:|---:|---|
| `606190063` | 43 | S3A19101411 | 1.1 | 200.71 | 336.88 | `606190063` |
| `S3A92202920` | 20 | S3240005 | 2 | 433.81 | 496.55 | `S3A92202920` |
| `129200388` | 70 | S3A92400911 | 1.1 | 58.96 | 677.24 | `129200388` |
| `S3A19100331` | 39 | S3A19100330 | 1.1 | 271.78 | 532.48 | `S3A19100331` |
| `S3M12200610` | 19 | S3240005 | 1 | 421.76 | 462.17 | `S3M12200610` |
| `V700104020` | 40 | S3A19100331 | 1.1 | 397.88 | 448.0 | `V700104020` |
| `A92L500009` | 73 | S3A95100311 | 1.1 | 143.79 | 422.61 | `A92L500009` |
| `A400081516` | 70 | S3A92400911 | 1.1 | 227.61 | 656.17 | `A400081516` |
| `605190074` | 53 | 60519R031 | 1.1 | 165.29 | 241.25 | `605190074` |
| `S3A95102610` | 20 | S3240005 | 2 | 153.78 | 608.93 | `S3A95102610` |
| `607220036` | 26 | S3M12200612 | 1.1 | 208.15 | 232.87 | `607220036` |
| `606200654` | 78 | S3A95101511 | 1.1 | 506.84 | 312.25 | `606200654` |
| `A92L500010` | 73 | S3A95100311 | 1.1 | 192.84 | 495.53 | `A92L500010` |
| `605190276` | 34 | S3A11100811 | 1.1 | 148.43 | 611.58 | `605190276` |
| `S3M12200612` | 23 | S3M12200610 | 1.1 | 466.65 | 375.73 | `S3M12200612` |
| `C591115110` | 53 | 60519R031 | 1.1 | 275.97 | 667.93 | `C591115110` |
| `606190064` | 43 | S3A19101411 | 1.1 | 452.37 | 367.16 | `606190064` |
| `608200116` | 41 | 60519R033 | 1.1 | 303.93 | 233.73 | `608200116` |
| `C591260110` | 70 | S3A92400911 | 1.1 | 209.25 | 179.91 | `C591260110` |
| `605190183` | 29 | S3A11100611 | 1.1 | 140.71 | 250.9 | `605190183` |
| `605190182` | 29 | S3A11100611 | 1.1 | 187.8 | 158.37 | `605190182` |
| `A92F200010` | 73 | S3A95100311 | 1.1 | 330.23 | 671.32 | `A92F200010` |
| `C670150710` | 66 | 60723R014 | 1.1 | 254.97 | 118.55 | `C670150710` |
| `607230219` | 66 | 60723R014 | 1.1 | 135.62 | 324.14 | `607230219` |
| `275209090` | 38 | S3A11300111 | 1.1 | 200.5 | 593.52 | `275209090` |
| `C480354707` | 25 | S3M12200321 | 1.1 | 165.0 | 171.74 | `C480354707` |
| `606210126` | 85 | S7A96100311 | 1.1 | 445.84 | 330.07 | `606210126` |
| `A92G600003` | 29 | S3A11100611 | 1.1 | 432.18 | 88.98 | `A92G600003` |
| `S3A92100311` | 51 | S3A92100310 | 1.1 | 277.07 | 242.09 | `S3A92100311` |
| `60519R030` | 52 | S3A92100311 | 1.1 | 207.98 | 224.33 | `60519R030` |

Resultado del cotejo visual de Stick Pack: las 30 referencias se leen en la posición indicada.
