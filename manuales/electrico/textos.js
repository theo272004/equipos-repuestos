// El fabricante tradujo su plano del italiano con errores. Aquí se corrige solo cómo se muestra;
// los datos de datos/*.json quedan tal como están en el PDF.
const CAMBIOS = [
  [/electrovalvula/gi, 'electroválvula'], [/\s*-*>\s*(vease )?esquema (neumatico|neumat\.?)/gi, ' (ver plano neumático)'], [/\binverter\b/gi, 'variador'],
  [/\brele\b/gi, 'relé'], [/statico/gi, 'estático'], [/a(r?)regladores de las dosis/gi, 'dosificadores'], [/a(r?)reglador de las dosis/gi, 'dosificador'], [/control areglada la dosis/gi, 'control de dosificación'],
  [/^disposici[oó]n (de )?componentes (de )?/i, ''], [/^ingreso$/i, 'Sensores en la máquina'], [/^salida$/i, 'Motores y válvulas en la máquina'], [/^display$/i, 'Botones y pantalla'], [/^teclado$/i, 'Teclado'], [/^armario electrico$/i, 'El tablero por dentro'],
  [/^armario borde maquina/i, 'Tablero junto a la máquina'], [/^cajita derivacion.*/i, 'Caja de la barrera intrínseca'], [/^(emergencias\/carter.*)/i, 'Paradas de emergencia y guardas'],
  [/control de la presio de laceite/gi, 'control de la presión de aceite'], [/einfriamiento/gi, 'enfriamiento'], [/fichass( fichass)?/gi, 'módulos del PLC'], [/aire compresa/gi, 'aire comprimido'], [/controle resistance/gi, 'control resistencia'], [/desengancho/gi, 'desenganche'],
  [/descargado/gi, 'descarga de'], [/descargo/gi, 'descarga'], [/\bborde maquina/gi, 'junto a la máquina'], [/laser/gi, 'láser'], [/valvules/gi, 'válvulas'], [/dosificacion/gi, 'dosificación'], [/pulmon\b/gi, 'pulmón'], [/linea\b/gi, 'línea'], [/nucleo/gi, 'núcleo'],
  [/repartencia automatica|rearranque automatica/gi, 'rearranque automático'], [/maquina paro/gi, 'máquina parada'], [/canula/gi, 'cánula'], [/estacion /gi, 'estación '], [/traccion/gi, 'tracción'], [/accionamentos/gi, 'accionamientos'], [/exspulsions/gi, 'expulsión'],
  [/--> *vease esquema neum\./gi, '(ver plano neumático)'], [/introduccion/gi, 'introducción'], [/expansion/gi, 'expansión'], [/aspiracion/gi, 'aspiración'], [/ventilacion/gi, 'ventilación'], [/piston/gi, 'pistón'], [/protecion/gi, 'protección'], [/obstruimiento/gi, 'obstrucción'],
  [/termicos/gi, 'térmicos'], [/magnetotermico/gi, 'magnetotérmico'], [/potenciometros/gi, 'potenciómetros'], [/\bcajito\b/gi, 'cajón'], [/posicion critico/gi, 'posición crítica'], [/lavadura tubos/gi, 'lavado de tubos'], [/maquina anteriore/gi, 'máquina anterior'], [/gestion/gi, 'gestión'],
  [/opturador/gi, 'obturador'], [/cuadro electrico electrico/gi, 'cuadro eléctrico'], [/cuchillo abiertos/gi, 'cuchillas abiertas'], [/resistencias insertadas/gi, 'resistencias activadas'], [/24vdc/gi, '24 V'], [/inversion/gi, 'inversión'], [/lector de tacas/gi, 'lector de marcas'], [/a hungo/gi, 'de hongo'],
  [/derechaizquierda/gi, 'derecha e izquierda'], [/cargamento/gi, 'carga'], [/abertura/gi, 'apertura'], [/recalentamiento/gi, 'calentamiento'], [/desenvolvimiento/gi, 'desenrollado'],
  [/\bcarteres\b/gi, 'guardas'], [/\bcarter\b/gi, 'guarda'], [/coligamiento/gi, 'conexión'], [/caja de bornes/gi, 'bornera'], [/\bnon utilizad/gi, 'no utilizad'], [/fichas fichas/gi, 'fichas'],
  [/fin recorrido magnet\./gi, 'final de carrera magnético'], [/proporc\./gi, 'proporcional'], [/fotocelula/gi, 'fotocélula'], [/modulo/gi, 'módulo'], [/proteccion/gi, 'protección'],
  [/electronica/gi, 'electrónica'], [/electrico/gi, 'eléctrico'], [/maqu[iα]na|mαquina/gi, 'máquina'], [/alimentacion/gi, 'alimentación'], [/posicion/gi, 'posición'], [/presion/gi, 'presión'],
  [/expulsion/gi, 'expulsión'], [/regulacion/gi, 'regulación'], [/disposicion/gi, 'disposición'], [/analogic/gi, 'analógic'], [/automatico/gi, 'automático'], [/señals/gi, 'señales'],
  [/interface operador/gi, 'pantalla del operador'], [/servoaccionamiento/gi, 'servomotores'], [/acustico/gi, 'sonoro'], [/vacio/gi, 'vacío'], [/rotacion/gi, 'rotación'], [/minima/gi, 'mínima'], [/maxima/gi, 'máxima'],
  [/\brasero\b/gi, 'rasador'], [/motor corsa/gi, 'motor de carrera'], [/tapone\b/gi, 'tapón'], [/tapadura/gi, 'tapado'], [/electricas/gi, 'eléctricas'], [/cinta film/gi, 'película'], [/pinzas? retiro/gi, 'pinzas de retiro'],
  [/señales luminosos/gi, 'luces de aviso'], [/ficha plc/gi, 'módulo del PLC'], [/fichas plc/gi, 'módulos del PLC'], [/ficha accionamiento/gi, 'tarjeta de mando'], [/a distancia completo/gi, 'a distancia'], [/automatica\b/gi, 'automático'],
];
const cache = new Map();
export function es(t) {
  if (!t) return '';
  if (!cache.has(t)) { let r = t; for (const [a, b] of CAMBIOS) r = r.replace(a, b); r = r.trim(); cache.set(t, r[0].toUpperCase() + r.slice(1)); }
  return cache.get(t);
}
export const plano = (t) => String(t ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

// Palabras de planta → palabras del plano.
export const SINONIMOS = {
  calienta: ['resistencia', 'temperatura', 'calentamiento', 'plancha'], calor: ['resistencia', 'temperatura', 'calentamiento'], frio: ['resistencia', 'temperatura'], caliente: ['resistencia', 'temperatura'],
  sella: ['soldadura', 'plancha', 'sellado'], sellado: ['soldadura', 'plancha', 'sellado'], papel: ['papel', 'bobina', 'film'], rollo: ['bobina'], lamina: ['film', 'bobina', 'papel'],
  aire: ['aire', 'presion', 'presostato'], puerta: ['guarda', 'carter'], tapa: ['guarda', 'carter', 'tapon', 'tapadura'], paro: ['emergencia', 'paro'], parada: ['emergencia', 'paro'], hongo: ['emergencia', 'hongo'],
  variador: ['inverter', 'variador', 'controlador de motor', 'convertidor', 'accionamiento'], sensor: ['detector', 'fotocelula', 'sonda', 'termopar', 'recorrido', 'celda', 'lector'], valvula: ['electrovalvula'], breaker: ['interruptor automatico', 'proteccion'], fusible: ['proteccion', 'portafusible'],
  contactor: ['contactor'], pantalla: ['display', 'ordenador', 'pantalla'], hmi: ['display', 'ordenador', 'pantalla'], boton: ['pulsante'], luz: ['columna luminosa', 'led'], torre: ['columna luminosa'], baliza: ['columna luminosa'], fuente: ['alimentador'],
  codificador: ['marcador', 'impresion'], sobre: ['bolsita', 'sobre', 'stick'], frasco: ['frasco'], tapon: ['tapon'], dosifica: ['dosis', 'dosificador', 'dosificacion'], dosificador: ['dosis', 'dosificador'], vibrador: ['vibrador'], motor: ['motor', 'inverter'], bomba: ['bomba', 'dosis'],
  termocupla: ['termopar'], banda: ['cinta', 'transporte'], corta: ['corte', 'cuchillo'], corte: ['corte', 'cuchillo'], arranca: ['marcha', 'seguridad', 'emergencia'], enciende: ['alimentacion'], rechazo: ['expulsion', 'defectuos'], formado: ['moldeo', 'moldeado'], forma: ['moldeo', 'moldeado'], pvc: ['moldeo', 'moldeado'], aluminio: ['cubierta', 'alu'], tapadera: ['cubierta'], troquel: ['corte', 'troquel'], servo: ['servo', 'accionamiento', 'servoaccionamiento'], reset: ['rearme', 'reset', 'rearmar'], rele: ['rele', 'contactor'], blister: ['blister'], encoder: ['encoder'],
};
const VACIAS = new Set(['el', 'la', 'los', 'las', 'no', 'de', 'del', 'un', 'una', 'se', 'que', 'en', 'por', 'y', 'a', 'esta', 'sale', 'funciona', 'responde', 'dañado', 'dañada', 'malo', 'mala', 'error', 'falla', 'prende']);
export function terminos(q) {
  const t = plano(q).split(/[\s,;]+/).filter((x) => x && !VACIAS.has(x));
  return t.map((x) => { const s = SINONIMOS[x] || SINONIMOS[x.replace(/e?s$/, '')]; return [x.length > 4 ? x.replace(/(es|s)$/, '') : x, ...(s || [])]; });
}
