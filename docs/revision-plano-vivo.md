# Plano vivo · Revisión de Blister 3 y FX30

**Prioridad de corrección.** La guía da por comprobado un circuito de seguridad al observar una sola señal. También declara abierto un cable sin haber localizado la interrupción. En la Blister 3 conviene corregir primero el diagnóstico de las guardas y de los paros. En la FX30, el de SQ1 a SQ3 y SB0.

## Prueba reproducible

Se abrieron las portadas publicadas de [Blister 3](https://theo272004.github.io/equipos-repuestos/manuales/electrico/index.html#blister3) y [FX30](https://theo272004.github.io/equipos-repuestos/manuales/electrico/index.html#fx30) en Chromium, en escritorio de 1280 × 780 y en vista táctil emulada de 360 × 780. Se recorrieron las listas de sensor, motor, calentamiento, seguridad y protección. Blister 3 añade la lista de válvulas. En FX30 las cinco listas reúnen 18 aparatos. Se completó la muestra de 20 con KE y SH1 desde sus fichas.

Para repetir cada ruta, buscar la sigla de la tabla, abrir **Revisar paso a paso**, iniciar y elegir la primera respuesta en cada decisión hasta ver **Empezar otra vez**. Las respuestas fueron simuladas. Las 40 rutas llegaron al final en ambos tamaños, con el mismo texto y sin desbordamiento horizontal del documento. El resultado solo cubre esa rama de cada guía. No se hicieron mediciones, maniobras ni pruebas en máquina.

**Grave** indica que la conclusión puede dar por buena una protección, atribuir una avería sin prueba o dirigir la revisión al componente equivocado. **Detalle** indica una mejora de identificación o de contexto. **Coincide** indica que el dato comparado se leyó igual y no requiere corrección. La página es la del PDF. La prueba no certifica el estado de los aparatos.

## Blister 3 · [Esquema 0591812](../manuales/blister3/B1240-esquema-electrico-0591812.pdf)

Las direcciones DI, DO y AI se contrastaron con los recuadros de cada circuito. La asignación completa de +1000 queda por confirmar.

| Máquina | Aparato | Qué dice la app | Qué dice el plano | Qué corregir | Gravedad |
|---|---|---|---|---|---|
| Blister 3 | +024-B1 | Control de aire. Sugiere acercar una pieza o mover el sensor. | P. 41, +024/1. El símbolo P está asociado a +2003-Z1.4.1 y a DI04, entrada 05. | Distinguir la señal de presión de un detector de proximidad. Retirar el ejemplo de acercar una pieza. | Grave |
| Blister 3 | +053-B2 | Mínimo de película, DI02/01. Termina en señal correcta. | P. 45, +053/1. B2, código 906288, es distinto del B1 de desbobinado. La entrada es DI02/01. | Mantener el canal. Distinguir el cambio de señal del ajuste del nivel mínimo. | Detalle |
| Blister 3 | +150-B1 | Control de expulsión de la vía 1, DI06/07. | P. 64, +150/2. B1, 909952, es la primera de cinco posiciones dibujadas. | Conservar la vía y el canal. El número de vías instaladas queda por confirmar. | Coincide |
| Blister 3 | +065-M11 | «Calefactor de contacto», DO07/02. Termina proponiendo cambiar bobina o válvula. | P. 49, +065/1. M11 está en el grupo de apertura de calentamiento, +2003-K1.4. | Identificarla como electroválvula desde el título. La maniobra manual y la necesidad de recambio quedan por confirmar. | Grave |
| Blister 3 | +070-M11 | Moldeo, DO07/05. Propone probar el mando manual y cambiar la bobina o la válvula. | P. 50, +070/1. M11 corresponde a +2003-V42. Solo se documenta aquí la conexión eléctrica. | No dar por existente o accesible un mando manual. Remitir a +2003 antes de concluir la causa. | Grave |
| Blister 3 | +150-M11 | Dedo de retención de la vía 1, DO08/05. Sugiere cambiar la válvula. | P. 63, +150/1. M11 corresponde a +2003-K2.6. Hay varias salidas diferentes del mismo módulo. | Conservar la identificación de la vía. Separar orden eléctrica de respuesta neumática, por confirmar. | Grave |
| Blister 3 | +023-M1 | Motor principal, 944797. Remite al error de +023-Q1. | P. 40, +023/1. M1 tiene ese código y está conectado a Q1. | Mantener la pareja. El significado del error depende del manual del accionamiento. | Coincide |
| Blister 3 | +080-Q1 | MC-4 3A, 918480. Pide anotar el código de alarma. | P. 53, +080/1. Q1 lleva la misma referencia en el avance posterior al moldeo. | Conservar el equipo y la referencia. | Coincide |
| Blister 3 | +082-M1 | Avance tras sellado, 929005. Lleva a +082-Q1. | P. 55, +082/1. M1, 929005, se representa bajo el controlador de este grupo. | Conservar el prefijo +082 para distinguirlo del avance de +080. | Coincide |
| Blister 3 | +062-A1-E1 | Compara con A2-E1 y al final enumera F1, F2 y Q1 a Q4. | P. 47, +062/1. A1-E1 es de 230 V y 1250 W. Su rama pasa por 062.01 y Q1. A2-E1 va por 062.05 y Q3. | Distinguir la pieza comparable de la alimentación real. Destacar F1 y Q1 para A1-E1. | Grave |
| Blister 3 | +062-Q1 | DO02/06. Pide medir una «bobina» y propone cambiar el aparato. | P. 47. Q1, 908165, distingue mando 3+ y 4 de potencia 1 y 2. Q11 tiene otro símbolo. | Representar la entrada de mando de Q1. Evitar tratarla como una bobina convencional o concluir sustitución con esa única observación. | Grave |
| Blister 3 | +100-E1 | Compara con E2 y E3 y concluye que la resistencia está bien. | P. 59, +100/1. Las tres indican 800 W. Tienen conexiones comunes a través de X1.1 y X1.2. | Conservar la comparación de potencia. Explicar que una lectura del conjunto no identifica un elemento individual. | Detalle |
| Blister 3 | +100-B1 | 907298. Lleva a AI02, entrada AI01, y usa como criterio una PT100. | P. 59. Se ven dos elementos, cuatro conductores y el módulo 750-461. La designación del elemento no se lee en esta figura. | Conservar canal y código. Marcar el tipo y los valores de prueba como «por confirmar» hasta disponer de la ficha. | Detalle |
| Blister 3 | +020-S1 | Si cambia DI01/05 concluye que el pulsador de consola está bien. | P. 36, +020/3. La indicación de consola DI02052 es distinta de la cadena hacia K1, I0. | Limitar la conclusión al cambio de indicación. La función de parada queda por verificar. | Grave |
| Blister 3 | +020-S2 | Si cambia DI01/06 da por bueno el pulsador de la puerta del armario. | P. 36. DI02055 es la indicación de S2. El esquema separa la señal de K1, I0. | Distinguir indicación individual y función de seguridad. Identificar S2 como pulsador, no como guarda. | Grave |
| Blister 3 | +021-B1 | Verde y amarilla fijas, guarda derecha bloqueada. Si cambia DI06/04, da por bueno el interruptor. | Pp. 38 y 96. En el MZM100 el estado de OUT es diagnóstico. Y1 e Y2 son salidas de seguridad distintas. | Mantener la lectura de los pilotos e identificar OUT como diagnóstico. No validar Y1 e Y2 desde esa entrada. | Grave |
| Blister 3 | +021-B2 | Da la misma conclusión para la izquierda con DI06/05. | Pp. 38 y 96. DI021102 corresponde a la izquierda. La tabla separa OUT de Y1 e Y2. | Limitar la conclusión a la entrada observada. No dar por validado el enclavamiento. | Grave |
| Blister 3 | +001-F22 | Ventiladores, K6A, 925620. Concluye corto o sobrecarga. | P. 16, +001/2. F22 alimenta los ventiladores M1 y M2. El plano no registra una avería. | Mostrar ambas cargas y presentar las causas como hipótesis. | Detalle |
| Blister 3 | +062-F1 | Incluye A2-E1 y A2-E2 entre las cargas dependientes de F1. | P. 47. F1 alimenta Q1 y Q2 de A1. La rama de A2 nace en F2 y pasa por Q3 y Q4. | Separar las dos ramas. Compartir hoja no implica depender de F1. | Grave |
| Blister 3 | +100-F3 | Protección térmica. El cierre dice «El fusible está bien». | P. 59. F3 lleva 318 °C y 936891, en serie con el circuito de sellado. | Mantener el nombre de protección térmica y distinguir continuidad de validación de temperatura. | Detalle |

## FX30 · [Esquema 19021](../manuales/fx30/FX30PROSTEP-19021-planos-electricos.pdf)

La portada avisa que no hay dibujo interior del tablero. Se cotejaron las hojas de circuito, las entradas y salidas del PLC y las listas de las páginas 19–20. En los motores se comprobó a qué accionamiento dirige la revisión. Las pantallas y los códigos internos de alarma no se describen en ese plano.

| Máquina | Aparato | Qué dice la app | Qué dice el plano | Qué corregir | Gravedad |
|---|---|---|---|---|---|
| FX30 | X0 | Contador del bobinador, entrada X0 de D1. El cambio de la luz confirma el sensor y el cable. | Pp. 10, 17 y 20. Sensor inductivo IE5338, X0 en X2, con alimentación L+ y L−. | Distinguir un cambio de entrada del conteo de vueltas. Incluir L+ junto a L− en «Sus cables». | Detalle |
| FX30 | SERV1 | Mando de velocidad y par desde D2. Remite a la pantalla de SERV1. | Pp. 4 y 14. V2 y V3 corresponden a WY3A y WY3B, hacia el eje principal. | Conservar la pareja de señales con sus retornos. | Coincide |
| FX30 | SERV2 | Velocidad y par del bobinador, V0 y V1. | Pp. 5 y 14. WY2A y WY2B llegan al accionamiento del bobinador. | Mantener V0 y V1 diferenciadas de las del eje principal. | Coincide |
| FX30 | M1 | 750 W. La ruta abre el diagnóstico de SERV1. | Pp. 4 y 19. M1, 750 W, está unido por U, V y W a SERV1. | Conservar la asociación. | Coincide |
| FX30 | M2 | 400 W. Remite a SERV2. | Pp. 5 y 19. Motor del bobinador de 400 W bajo SERV2. | Conservar la asociación. | Coincide |
| FX30 | M3 | 200 W. Remite a SERV3. | Pp. 6 y 19. Motor del rodillo de impresión de 200 W conectado a SERV3. | Conservar la asociación. | Coincide |
| FX30 | SERV3 | Accionamiento A5N. Agrupa 1 y 2 con las fases del motor en «Sus cables». | Pp. 6 y 9. X2A y X2B van a los enlaces Ethernet 1 y 2 del módulo de ejes. | Identificar ambos enlaces como comunicaciones, separados de U, V y W. | Detalle |
| FX30 | KA4 | Mando de calentamiento, salida Y9. Termina en «Cambia el aparato». | Pp. 7, 13 y 19. Y9 gobierna la bobina. Dos contactos conmutan las líneas del termoventilador. | Distinguir fallo de mando, bobina y contactos. El esquema no confirma que se requiera sustitución. | Grave |
| FX30 | SB0 | Si cambia X3, considera bueno el aparato. | Pp. 8 y 10. X3 es indicación. Hay otro contacto de SB0 entre E1 y E2 en la cadena de emergencia. | No concluir que la cadena funciona a partir de X3. Mostrar ambos contactos. | Grave |
| FX30 | SQ1 | Tras «Cambia bien» declara «El cable está abierto». | Pp. 8 y 20. Detector izquierdo entre L+ y E1/2. SQ2 y SQ3 siguen en serie. | Indicar que falta localizar la interrupción. No atribuirla automáticamente al cable. | Grave |
| FX30 | SQ2 | Da por abierto el cable al cambiar bien el contacto. | Pp. 8 y 20. Detector derecho entre E1/2 y E1/1, en serie con SQ1 y SQ3. | Mostrar los dos tramos y dejar la causa por confirmar. | Grave |
| FX30 | SQ3 | Da el mismo diagnóstico de cable abierto. | Pp. 8 y 10. Entre E1/1 y E1. E1 también se dirige a la entrada X4. | Distinguir la señal conjunta X4 del estado individual del detector. | Grave |
| FX30 | QU1 | Portafusible 2P. La revisión habla de un fusible y una salida. | Pp. 4 y 19. Dos polos hacia 1L1 y 1L2 de SERV1. | Identificar ambos polos antes de cerrar el resultado. | Detalle |
| FX30 | QU2 | Portafusible 2P. El cierre es «El fusible está bien». | Pp. 5 y 19. Hay dos ramas, 2L1 y 2L2 hacia SERV2. | Mostrar un resultado por polo. | Detalle |
| FX30 | QU3 | La ruta vuelve a una única salida. | Pp. 6 y 19. Los dos polos salen por 3L1 y 3L2 hacia SERV3. | Distinguirlos de las auxiliares 5L1.1 y 5L2.1. | Detalle |
| FX30 | QU4 | Portafusible 2P. Pide seguir el cable de salida. | Pp. 7 y 19. Salen 4L1 y 4L2 hacia los contactos de KA4. | Señalar las dos líneas y el relé que sigue. | Detalle |
| FX30 | QU5 | Portafusible 2P. La ruta termina con una salida genérica. | Pp. 7 y 19. Las líneas 5L1 y 5L2 se ramifican a FAN, auxiliares y GD1. | Distinguir ambas ramas de la protección de continua QU5.1. | Detalle |
| FX30 | QU5.1 | 1P, 24VDC y L+. | Pp. 7 y 19. Un polo en el positivo después de GD1, hacia X2. | Conservar la sigla completa, incluido el sufijo .1. | Coincide |
| FX30 | KE | Relé de cuatro contactos. La revisión de bobina acaba en recambio. | Pp. 4, 5, 8 y 19. Bobina entre E3 y L−, contacto en paralelo con SH1 y contactos de habilitación en los ejes. | Separar bobina, mantenimiento del circuito y habilitación. El recambio queda por confirmar. | Grave |
| FX30 | SH1 | Si cambia X7 considera buenos el pulsador y el cable. | Pp. 8, 10, 13 y 20. El contacto E2–E3, la entrada X7 y la lámpara Y6 son funciones distintas. | Limitar el resultado a X7. No extenderlo al circuito de rearme ni al piloto. | Grave |

## Comprobación tras corregir

Repetir primero SQ1 con «Cambia bien», SB0 con cambio de X3, +021-B1 con cambio de diagnóstico y +062-F1 con disparo. El resultado debe indicar qué se observó y qué sigue por confirmar. En +062-F1, solo A1 debe aparecer como placa alimentada por esa protección.
