# Blister 3 · Uhlmann B1240 · Plano 0591812

[Escaneo de origen](../../manuales/blister3/B1240-esquema-electrico-0591812.pdf) · [Transcripción](blister3.json)

## Lectura del plano

El PDF tiene 101 páginas. Para superponer los recuadros, girar cada página 90° en sentido horario y conservar el marco exterior completo de 792 × 612 puntos. El borde impreso se desplaza y está inclinado de forma distinta en cada escaneo. Un recorte adicional o un enderezamiento cambiaría las coordenadas.

La hoja se identifica por lugar y número local. Por ejemplo, `+150/1` es la primera hoja de expulsión de blísteres defectuosos. La sigla local se completa con el lugar del cajetín o el prefijo indicado junto al símbolo. Así se distinguen los distintos Q11. Los bornes comunes de la página 94 se conservan con su nombre de regleta. Los recuadros señalan rótulos y pueden incluir parte de un texto contiguo.

## Alcance y dudas

- Se registraron 322 identificadores con 1.063 posiciones, incluidas 255 en las vistas del armario de las páginas 99 a 101. La página 98 corresponde al panel de mando. La primera página no tiene contenido legible y los cajetines 100 y 101 no llevan título.
- **Materiales incompletos.** Las páginas 10 a 12 son índices. Anuncian listas S_1 y S_2 que no están en el archivo. Se recogieron 156 fichas con descripción a partir de circuitos, leyendas y vistas. Las demás siglas llevan una duda. Un código situado junto al símbolo se conserva como referencia impresa, sin atribuirle un origen comercial. Las placas con signos de interrogación se dejaron sin completar en esos campos.
- **Asignaciones incompletas.** El índice de la página 9 remite a +1000/1 hasta +1000/9. Estas hojas tampoco están en el PDF. Los circuitos permiten leer 69 entradas y 61 salidas. Se conservan el símbolo, la dirección local, el módulo y la página. Se omitieron las asociaciones sin aparato único y los valores de byte, bit o LED que no constan en los recuadros. No se reconstruyeron los cables.
- La página 38 muestra una preparación para ALU. Las cinco vías representadas en las páginas 63 y 64 dependen del formato. La página 76 muestra dos códigos junto a Q1. Estas cuestiones requieren confirmación antes de identificar piezas en planta.

Para completar el inventario y verificar las asignaciones hacen falta las hojas de materiales y las de +1000 citadas en el índice. La muestra comprueba los rótulos transcritos, sin medir la cobertura de los que puedan faltar.

Durante la revisión se corrigió la lectura de `B3-DB_SE` en la página 57. Se repitió la comparación con la versión corregida. En la tabla se muestra la sigla normalizada con su lugar, incluso cuando el prefijo está en el cajetín.

## Control visual de 30 siglas

Se ordenaron las 317 siglas con posición en circuito, PLC o tablero y se tomaron 30 sin reposición con `random.Random(591812).sample` de Python. Para cada una se comparó la primera posición elegible con un recorte del PDF. Las coordenadas indican la esquina superior izquierda del recuadro en puntos, desde el marco de la imagen.

| Sigla | Página PDF | Hoja | x | y | Lectura del recorte |
|---|---:|---|---:|---:|---|
| +2003-V42 | 50 | +070/1 | 86.0 | 373.2 | +2003-V42 |
| +006-A1-X1 | 29 | +006/3 | 506.2 | 336.8 | +006-A1-X1 |
| +004-K10.DO05 | 23 | +004/1 | 272 | 53 | +004-K10.DO05 |
| +810-F1 | 82 | +810/1 | 138.5 | 134.2 | +810-F1 |
| +095-13-U02 | 58 | +095/1 | 320.2 | 405.8 | +095-13-U02 |
| +590-V1 | 80 | +590/1 | 174.5 | 196.8 | +590-V1 |
| +065-M12.14 | 49 | +065/1 | 112.5 | 381.5 | +065-M12.14 |
| +082-M1 | 55 | +082/1 | 99.8 | 486.5 | +082-M1 |
| +062-X3 | 48 | +062/2 | 272.0 | 255.0 | +062-X3 |
| +002-F11 | 19 | +002/2 | 125.8 | 157.0 | +002-F11 |
| +530-Q11 | 77 | +530/1 | 116.0 | 197.2 | +530-Q11 |
| +2073-V8 | 65 | +160/1 | 590.2 | 372.0 | +2073-V8 |
| +012-Q11 | 31 | +011/1 | 262.8 | 198.0 | +012-Q11 |
| +170-Q11 | 67 | +170/1 | 117.0 | 202.8 | +170-Q11 |
| +006-T1-X3 | 29 | +006/3 | 53.2 | 241.2 | +006-T1-X3 |
| +006-K1-X3 | 71 | +321/1 | 548.2 | 343.8 | +006-K1-X3 |
| +006-K1-Monitor | 29 | +006/3 | 487.8 | 119.2 | +006-K1-Monitor |
| +090-B3-DB_SE | 57 | +090/1 | 531.0 | 186.2 | +090-B3-DB_SE |
| +062-Q2 | 47 | +062/1 | 280.0 | 218.8 | +062-Q2 |
| +004-K10.AI03 | 23 | +004/1 | 348 | 306 | +004-K10.AI03 |
| +2003-K1.17 | 62 | +140/1 | 77.5 | 389.0 | +2003-K1.17 |
| +004-K10.V2 | 23 | +004/1 | 366 | 53 | +004-K10.V2 |
| +095-13-U04 | 58 | +095/1 | 391.5 | 405.8 | +095-13-U04 |
| +062-Q1 | 47 | +062/1 | 172.2 | 218.5 | +062-Q1 |
| +531-X1 | 79 | +531/1 | 120.0 | 341.8 | +531-X1 |
| X1.9a | 31 | +011/1 | 185.0 | 275.2 | X1.9a |
| +062-Q3 | 47 | +062/1 | 473.2 | 219.0 | +062-Q3 |
| +062-Q11 | 47 | +062/1 | 180.5 | 168.2 | +062-Q11 |
| +500-S1 | 75 | +500/1 | 115.5 | 126.2 | +500-S1 |
| +002-F3 | 18 | +002/1 | 483.2 | 108.2 | +002-F3 |

Resultado final: 30 coincidencias de sigla y página en la muestra. Esta comprobación no certifica el cableado ni la instalación física.

## Aclaraciones por símbolo

Claude completó con la imagen de cada hoja lo que no tiene ficha pero sí símbolo claro: 29 electroválvulas con su segunda sigla (`ubic`), 7 resistencias con su potencia, 4 termostatos, el interruptor principal, los contactores sin descripción, supresores, diodos y pulsadores. Se agregaron `+100-E1` y `+100-E2`, que estaban dibujadas en la hoja +100/1.

En la hoja +330/1 el plano se contradice con `+330-M12`: junto al PLC dice cilindro izquierdo y junto a la válvula dice cilindro derecho. Queda por confirmar en la máquina.
