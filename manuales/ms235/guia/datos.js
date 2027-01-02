// El camino del laminado en la MS235. Textos de scripts/gemelo-ms235/piezas.mjs y del manual de calibrado S4220003.
export const RECORRE = [
  ['bobina', 'bobina', 'El rollo', 'La bobina va en un eje que se infla con aire y la agarra por dentro. Una correa la frena para que el laminado salga tenso.'],
  ['papel', 'desbobinado', 'Se parte en dos', 'El laminado sube por los rodillos. El balancín lo mantiene tenso y una cuchilla redonda lo corta en dos bandas.'],
  ['guias', 'guias', 'Quedan cara a cara', 'Dos barras a 45 grados giran cada banda. Así bajan una frente a la otra.'],
  ['fotocelula', 'fotocelula', 'Lee la muesca', 'La fotocelda B30.10 busca la muesca impresa y corrige el avance. Si está sucia, el sobre sale corrido.', 'Limpiar el lente cada semana. Manual de calibrado, pág. 86.'],
  ['dosificacion', 'dosificacion', 'Cae el producto', 'La tolva llena la válvula de estrella. Ella entrega una dosis a cada sobre antes de que se cierre.'],
  ['soldadura', 'soldadura', 'Sella', 'Las dos placas calientes aprietan las bandas y forman el sobre. Los resortes dan la presión y el aire la suelta.', 'Cierre y presión: manual de calibrado, págs. 20 y 70 a 73.'],
  ['arrastre', 'arrastre', 'Avanza un sobre', 'Los rodillos halan la banda ya sellada, un sobre por ciclo. Si patinan, el largo cambia.', 'Desgaste y presión: manual de calibrado, pág. 69.'],
  ['corte', 'corte', 'Corta', 'Cinco cuchillas de disco separan las seis filas. Luego la cuchilla que gira corta cada sobre.', 'Distancia entre cuchillas, cada semana. Manual de calibrado, págs. 23 y 24.'],
  ['pinzas', 'pinzas', 'Las pinzas lo bajan', 'Toman los seis sobres antes del corte, los bajan y los sueltan sobre la banda.'],
  ['salida', 'salida', 'Salen', 'La banda los lleva al encajado. El sensor láser revisa cada sobre.', 'Tensión y centrado de la lona, cada semana. Manual de calibrado, págs. 120 y 121.'],
  ['motor', 'motor', 'Lo que mueve todo', 'Detrás de la pared, el motor mueve el eje de levas con una cadena en aceite. El volante permite girarla a mano.']
];
