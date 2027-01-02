// Método de revisión. Los pasos son el orden normal para buscar una falla eléctrica;
// los datos (módulo, LED, pin, cable, hoja, código) salen del plano de cada máquina.
// Cada paso: t título, d texto, ver qué mostrar en el plano, ops [[botón, siguiente]].
import { es } from './textos.js';

// Las máquinas transcritas a mano traen la clase ya puesta en c.cl (ver scripts/hojas-electrico.py).
const con = (c, ...k) => k.includes(c.cl);
export const TIPOS = {
  sensor: { t: 'Un sensor no responde', d: 'Detectores, fotocélulas, sondas', es: (s, c) => c.cl ? con(c, 'sensor') : s[0] === 'B' },
  valvula: { t: 'Una válvula no actúa', d: 'Electroválvulas', es: (s, c) => c.cl ? con(c, 'valvula') : s[0] === 'Y' },
  motor: { t: 'Un motor no gira', d: 'Motores y sus variadores', es: (s, c) => (c.cl ? con(c, 'motor', 'variador') : s[0] === 'M') && !/ventilador/i.test(c.d || '') },
  calor: { t: 'No calienta', d: 'Resistencias, relés y sondas', es: (s, c) => c.cl ? con(c, 'resistencia', 'temperatura') || con(c, 'rele', 'fusible', 'proteccion') && /calenta|sellado/i.test(`${c.d} ${c.fn}`) : s[0] === 'R' || /sonda|termopar|estatico|statico/i.test(c.d || '') || /resistencia|temperatura/i.test(c.fn || '') && 'BK'.includes(s[0]) },
  seguridad: { t: 'Puerta o emergencia', d: 'La máquina no deja arrancar', es: (s, c) => c.cl ? con(c, 'seguridad') || /tapa de seguridad|emergencia/i.test(c.d) : s[0] === 'S' && /seguridad|emergencia/i.test(`${c.d} ${c.fn}`) },
  proteccion: { t: 'Saltó una protección', d: 'Breakers y fusibles', es: (s, c) => c.cl ? con(c, 'proteccion', 'fusible') : s[0] === 'F' },
};

export function clase(s, c, plc) {
  if (c.cl) return c.cl;
  const d = `${c.d || ''}`.toLowerCase(), x = s[0], mando = plc.find((e) => e.c === s);
  if (/sonda|termopar/.test(d)) return 'temperatura';
  if (/encoder|celda de carga|transductor/.test(d)) return 'otro';
  if (x === 'B') return mando ? 'sensor' : 'otro';
  if (x === 'S') return /seguridad|emergencia/.test(d + (c.fn || '').toLowerCase()) ? 'seguridad' : mando ? 'boton' : 'otro';
  if (x === 'Y') return mando ? 'valvula' : 'otro';
  if (x === 'K') return 'rele';
  if (x === 'M') return 'motor';
  if (x === 'F') return 'proteccion';
  if (x === 'R') return 'resistencia';
  if (/inverter|accionamiento/.test(d)) return 'variador';
  return 'otro';
}

export function ruta(s, ctx) {
  const { D, c, plc, en, pide } = ctx, k = clase(s, c, plc), E = plc.find((e) => e.c === s && e.io === 'E'), S = plc.find((e) => e.c === s && e.io === 'S');
  const Q = Object.entries(D.comps).find(([, x]) => /^(interruptor (general|principal)|seccionador tripolar)/i.test(x.d || ''))?.[0];
  const CL = { A: ['variador'], F: ['proteccion', 'fusible'], R: ['resistencia'], K: ['rele'], M: ['motor'] };
  const junto = (letra, prueba = () => true) => ctx.vecinos.filter((v) => { const o = D.comps[v]; return o.cl ? [...letra].some((l) => CL[l].includes(o.cl)) : letra.includes(v[0]) && prueba(o); });
  // Con número de LED se nombra el LED; si el plano solo da el pin, se habla de la luz de esa entrada o salida.
  const punto = (e) => `${e.io === 'S' ? 'salida' : 'entrada'} ${e.pin || e.direccion}`, nom = (e) => (e.led ? `el LED ${e.led}` : `la luz de la ${punto(e)}`), luz = (e) => (e?.led ? 'ese LED' : 'esa luz');
  // Lo que de verdad depende de s según el plano (c.rama), o lo unido por un cable. Compartir hoja no basta.
  const dependen = () => c.rama || (c.cl ? ctx.unidos.filter((v) => ['motor', 'rele', 'resistencia', 'variador'].includes(D.comps[v].cl)) : junto('MRKA'));
  const alimentan = (letras) => c.cl && !D.comps[s].cl.match(/motor|variador/) ? Object.keys(D.comps).filter((o) => D.comps[o].rama?.includes(s)) : junto(letras);
  const cod = pide ? `\n${pide}` : '';
  const P = {};
  P.inicio = { t: 'Primero, tus manos', d: `Con el tablero abierto trabaja solo personal autorizado. Mirar un LED se hace sin tocar nada. Para tocar, medir continuidad o cambiar una pieza: corta${Q ? ` en ${Q}` : ' la energía'}, pon candado y tarjeta, y comprueba que no hay tensión.`, ver: Q ? ['tablero', Q] : null };
  const cable = (e, sig) => ({ t: e.w ? `Revisa el cable ${e.w}` : 'Revisa el cable', d: `Sin tensión, mide continuidad del cable ${e.w || 'de señal'} entre ${s} y ${e.w ? `el pin ${e.pin}` : `la ${punto(e)}`} del módulo ${e.mod}. Mira también que los conectores y los bornes estén apretados.`, ver: e.w ? ['hilo', e.w] : ['circuito', s], ops: [['Hay continuidad', sig], ['No hay continuidad', 'abierto']] });
  P.abierto = { fin: 1, t: 'El cable está abierto', d: 'Busca el punto: conector, borne o tramo que se dobla con el movimiento. Repáralo, cierra y repite la prueba.' };
  const led = (e, d, si, no) => ({ t: e.led ? `Mira el LED ${e.led} del ${e.mod}` : `Mira la ${punto(e)} de ${e.mod}`, d: e.led ? d : `${d}\nSi ese módulo no muestra la luz, pide que miren la señal${e.simbolo ? ` ${e.simbolo}` : ''} en el programa.`, ver: ['tablero', e.mod], ops: [si, no] });
  // Medir bien un contacto no dice dónde está el corte: solo que no es él.
  P.falta = { fin: 1, t: 'Falta encontrar el corte', d: k === 'rele' || k === 'valvula' ? 'La orden no le llega. Puede haber un contacto abierto antes, un borne flojo o un cable cortado. Sigue la línea en el plano.' : 'Este aparato responde bien. Puede haber otro contacto en serie, un borne flojo o un cable cortado. Sigue la línea en el plano y mide tramo por tramo, sin tensión.', ver: ['circuito', s] };
  const inst = en(s, 'maquina') ? ['maquina', s] : ['circuito', s];
  if (k === 'sensor') {
    const aire = /presi|aire comprimido/i.test(`${c.d} ${c.fn}`), calor = /temperatura/i.test(`${c.d} ${c.fn}`);
    const prueba = aire ? 'Mira el manómetro y compara: al llegar la presión,' : calor ? 'Es un aviso de temperatura: cuando se calienta o se enfría,' : `Acciona ${s} (acércale una pieza o muévelo) y`;
    P.inicio.ops = [['Listo, empezar', 'led']];
    P.led = led(E, `${prueba} mira si ${luz(E)} cambia.`, ['Sí cambia', 'llega'], ['No cambia', 'aparato']);
    P.llega = { fin: 1, t: 'La señal llega bien', d: 'El sensor, el cable y la entrada responden. Si cuenta mal o avisa tarde, busca en el ajuste, en la mecánica o en la condición que pide la pantalla.' };
    P.aparato = { t: 'Mira el sensor', d: aire ? '¿Su manguera está bien puesta y sin doblar? Si trae luz o pantalla, mira si cambia con la presión.' : calor ? '¿Está firme y con los cables apretados? Mira en qué valor está puesto.' : '¿Está limpio, firme y a buena distancia? Acciónalo y mira la lucecita que trae el propio sensor.', ver: inst, ops: [['Su luz cambia', 'cable'], ['Su luz no cambia', 'alim'], ['Estaba sucio o corrido', 'ajuste']] };
    P.ajuste = { fin: 1, t: 'Límpialo y ajústalo', d: `Fíjalo bien y repite la prueba: ${nom(E)} de ${E.mod} debe cambiar cada vez.` };
    P.alim = { t: 'Mide si le llega corriente', d: 'Con cuidado y personal autorizado: entre los dos cables de alimentación del sensor debe haber 24 V DC.', ver: ['circuito', s], ops: [['Hay 24 V', 'cambia'], ['No hay 24 V', 'sin24']] };
    P.sin24 = { fin: 1, t: 'El problema está antes del sensor', d: 'Toca en el plano el cable que lo alimenta: se enciende completo y te dice en qué hoja sigue. Revisa el conector, el borne y la protección de 24 V.', ver: ['circuito', s] };
    P.cambia = { fin: 1, t: 'Cambia el sensor', d: `Tiene corriente y no responde.${cod}` };
    P.cable = cable(E, 'entrada');
  } else if (k === 'temperatura') {
    const pt = /pt100/i.test(`${c.d} ${c.t}`) || E && /pt100/i.test(D.comps[E.mod]?.d || '');
    P.inicio.ops = [['Listo, empezar', 'lee']];
    P.lee = { t: 'Mira la temperatura en pantalla', d: 'Compárala con un termómetro de contacto en la plancha.', ver: inst, ops: [['No coincide o salta', 'mide'], ['Coincide', 'bien']] };
    P.bien = { fin: 1, t: 'La sonda está bien', d: `Si no calienta, revisa la resistencia, el relé y el contactor.${junto('RK').length ? ' En la misma hoja están ' + junto('RK').slice(0, 8).join(', ') + '.' : ''}` };
    P.mide = { t: 'Mide la sonda', d: pt ? `${c.cl && !/pt100/i.test(`${c.d} ${c.t}`) ? 'Su entrada en el PLC es para PT100; confírmalo en la sonda. ' : ''}Sin tensión y desconectada: una PT100 mide unos 100 Ω a 0 °C y cerca de 110 Ω a temperatura ambiente. Si da infinito está abierta; si da casi 0, en corto.` : 'Sin tensión y desconectada: un termopar debe dar continuidad. Si da infinito está abierto.', ver: ['circuito', s], ops: [['Mide bien', 'conx'], ['Abierta o en corto', 'cambia']] };
    P.conx = { fin: 1, t: 'Revisa el cable y el conector', d: `Un borne flojo cambia la lectura.${E ? ` Llega al ${E.mod}, entrada ${E.pin || E.direccion}.` : ''}`, ver: ['circuito', s] };
    P.cambia = { fin: 1, t: 'Cambia la sonda', d: `Al montarla, que toque el fondo del alojamiento.${cod}` };
  } else if (k === 'seguridad' || k === 'boton') {
    const hongo = /pulsa|hongo|paro/i.test(c.d || '') && !/guarda|carter|interruptor de seguridad/i.test(c.d), seg = k === 'seguridad', todos = plc.filter((e) => e.c === s && e.io === 'E'), leds = todos.map((e) => e.led || `${e.pin} (${e.mod})`).join(' y '), dos = seg && todos.length > 1, plural = E?.led ? `los LED ${leds}` : `las entradas ${leds}`;
    P.inicio.ops = [['Listo, empezar', E ? 'cierra' : 'contacto']];
    P.cierra = { t: seg ? 'Cierra y libera' : 'Pruébalo', d: seg ? `${hongo ? 'Gira el hongo para soltarlo.' : 'Cierra bien la guarda o gira el hongo para soltarlo.'} Revisa que ${s} ${hongo ? 'salga completo' : 'entre completo'} y no esté golpeado.` : `Presiona ${s}. No debe quedarse pegado.`, ver: en(s, 'mando') ? ['mando', s] : inst, ops: [['Sigue igual', 'led'], ['Ya quedó', 'quedo']] };
    P.quedo = { fin: 1, t: 'Listo', d: seg ? 'Haz el reset. Nunca puentees un interruptor de seguridad para poder trabajar.' : 'Repite la prueba un par de veces.' };
    if (E) P.led = led(E, dos ? `Este aparato usa dos canales: mira ${plural}. Los dos deben cambiar juntos al abrir y cerrar.` : `Acciona ${s} y mira si ${luz(E)} cambia.`, ['Sí cambia', 'llega'], ['No cambia', 'contacto']);
    if (todos.length > 1) P.led.t = E.led ? `Mira los LED ${leds} del ${E.mod}` : `Mira ${plural}`;
    P.llega = { fin: 1, t: seg ? 'El aviso sí cambia' : 'La señal llega al PLC', d: seg ? 'Ese punto solo le avisa al PLC. No prueba que la parada funcione. Mira si falta el reset o hay otra guarda abierta en «Puerta o emergencia». La prueba de la parada la hace personal autorizado.' : 'Para esa entrada, el pulsador y el cable responden. Si tiene otros contactos o una luz, se revisan aparte. Mira qué condición pide la pantalla.' };
    P.contacto = { t: 'Mide el contacto', d: `Sin tensión, mide continuidad en los contactos de ${s} y acciónalo. Debe cambiar claro, sin valores intermedios.`, ver: ['circuito', s], ops: [['Cambia bien', E ? 'cable' : 'falta'], ['No cambia', 'cambia']] };
    if (E) P.cable = cable(E, 'entrada');
    if (c.t === 'MZM100') { // luces y códigos: hoja +994/1 del plano
      const tabla = ['hoja', c.ayuda, [34, 68, 366, 216]], rojos = ['hoja', c.ayuda, [34, 342, 400, 172]];
      P.inicio.ops = [['Listo, empezar', 'luces']];
      P.luces = { t: `Mira las luces de ${s}`, d: 'Están en el propio interruptor de la guarda. Mirarlas no necesita abrir el tablero.', ver: tabla, ops: [['Verde y amarilla fijas', 'bloqueada'], ['Verde fija y amarilla intermitente', 'cerrada'], ['Solo verde', 'abierta'], ['Roja', 'roja'], ['Ninguna', 'apagada']] };
      P.bloqueada = { t: 'Sus luces dicen cerrada y bloqueada', d: 'Así debe verse para trabajar. Las luces son un aviso: las salidas de seguridad Y1 y Y2 se revisan aparte, con personal autorizado.', ver: tabla, ops: E ? [['Revisar el aviso al PLC', 'led'], ['Ya quedó', 'quedo']] : [['Ya quedó', 'quedo']] };
      P.cerrada = { fin: 1, t: 'Está cerrada, pero sin bloquear', d: 'La guarda está bien puesta y espera la orden de bloqueo. Haz el reset y el arranque. Si no bloquea, revisa las otras guardas y la parada de emergencia.', ver: ['circuito', s] };
      P.abierta = { t: 'La lee como abierta', d: 'Cierra bien la guarda. Mira que la pieza que llega al interruptor esté firme, limpia y de frente.', ver: ['circuito', s], ops: [['Ya cambió la luz', 'luces'], ['Sigue solo verde', 'cambia']] };
      P.apagada = { fin: 1, t: 'No le llega corriente', d: 'Revisa su conector y los 24 V. En el plano, la flecha del borde de la hoja dice de dónde vienen.', ver: ['circuito', s] };
      P.roja = { t: 'Cuenta los destellos rojos', d: 'El número de destellos dice qué falla.', ver: rojos, ops: [['1 o 2 destellos', 'salidas'], ['3 destellos', 'cruce'], ['5 destellos', 'pieza'], ['10 destellos', 'iman'], ['Roja fija', 'cambia']] };
      P.salidas = { fin: 1, t: 'Error en una salida', d: 'Un destello es la salida Y1 y dos destellos, la Y2. Revisa ese cable hasta el tablero. El aviso apaga el interruptor a los 30 minutos.', ver: ['circuito', s] };
      P.cruce = { fin: 1, t: 'Cables cruzados', d: 'Hay un corto entre los cables de las salidas Y1 y Y2. Búscalo en el conector y donde el cable se dobla. El aviso apaga el interruptor a los 30 minutos.', ver: ['circuito', s] };
      P.pieza = { fin: 1, t: 'Error en la pieza de la guarda', d: 'Revisa la pieza que llega al interruptor: suelta, golpeada o de otro modelo.', ver: rojos };
      P.iman = { fin: 1, t: 'El imán está muy caliente', d: 'Déjalo enfriar y busca por qué se calienta antes de seguir.', ver: rojos };
      if (E) { P.led = led(E, `Abre y cierra la guarda y mira si ${luz(E)} cambia.`, ['Sí cambia', 'llega'], ['No cambia', 'cable']); }
      delete P.cierra; delete P.contacto;
    }
    P.cambia = { fin: 1, t: 'Cambia el aparato', d: `${seg ? 'Usa el mismo modelo y prueba la parada antes de entregar.' : 'Usa el mismo modelo.'}${cod}` };
  } else if (k === 'valvula' || k === 'rele') {
    const v = k === 'valvula', ssr = /^Conmutación/.test(c.d || '');
    P.inicio.ops = [['Listo, empezar', S ? 'led' : 'bobina']];
    if (S) P.led = led(S, `Haz que la máquina lo pida y mira si ${luz(S)} enciende. Cuando enciende, el PLC está mandando a ${s}.`, ['Enciende', 'bobina'], ['No enciende', 'condicion']);
    P.condicion = { fin: 1, t: 'El PLC no lo está mandando', d: `${s} no es el problema todavía. Falta una condición: guarda abierta, aire, temperatura o receta. Mira el mensaje de la pantalla.` };
    P.bobina = { t: `Mide en la bobina de ${s}`, d: 'Con cuidado y personal autorizado: cuando la máquina lo pide debe haber 24 V DC en la bobina.', ver: ['circuito', s], ops: [['Hay 24 V y no actúa', v ? 'manual' : 'cambia'], ['No hay 24 V', S ? 'cable' : 'falta'], ...(v ? [] : [['Actúa, pero no pasa corriente', 'contactos']])] };
    if (S) P.cable = cable(S, 'salida');
    if (v) P.manual = { t: 'Prueba el mando manual', d: 'Si la válvula trae botón manual, úsalo con las manos fuera del recorrido y la zona despejada.', ver: inst, ops: [['A mano sí mueve', 'cambia'], ['A mano tampoco', 'aire'], ['No tiene botón', 'ohm']] };
    if (v) P.ohm = { t: 'Mide la bobina sin tensión', d: 'Corta, bloquea, desconecta la bobina y mide en ohmios. Compárala con una igual.', ver: inst, ops: [['Da infinito o muy distinto', 'cambia'], ['Mide parecido', 'aire']] };
    P.aire = { fin: 1, t: 'Busca en el aire', d: 'Mira presión, mangueras dobladas y el cilindro. Sigue con el plano neumático.' };
    if (ssr) { // relé electrónico: no tiene bobina ni hace clic (mando 3+ y 4, potencia 1 y 2)
      P.bobina = { t: `Mide el mando de ${s}`, d: 'Es un relé electrónico: no tiene bobina ni suena. Con cuidado y personal autorizado: cuando la máquina lo pide debe haber 24 V DC entre 3+ y 4.', ver: ['circuito', s], ops: [['Hay 24 V', 'contactos'], ['No hay 24 V', S ? 'cable' : 'falta']] };
    }
    P.contactos = { t: 'Mide los contactos', d: ssr ? 'Con el mando puesto, compara la tensión que entra por 1 y la que sale por 2, con la resistencia conectada.' : 'Compara la tensión de entrada y la de salida de cada contacto de potencia.', ver: ['circuito', s], ops: [['Entra y no sale', 'cambia'], ['Entra y sale', 'carga']] };
    P.carga = { fin: 1, t: 'Sí deja pasar la corriente', d: 'Sigue el cable de salida hacia la carga: tócalo en el plano y se enciende completo.', ver: ['circuito', s] };
    P.cambia = { fin: 1, t: v ? 'Apunta a la bobina o la válvula' : 'Apunta a este aparato', d: `Recibe la orden y no responde. Si tienes uno igual, pruébalo antes de darlo por malo.${cod}` };
  } else if (k === 'motor' || k === 'variador') {
    const A = k === 'variador' ? [s] : junto('A', (x) => /inverter|accionamiento/i.test(x.d || '')), F = junto('F'), fus = D.comps[F[0]]?.cl === 'fusible';
    P.inicio.ops = [['Listo, empezar', A.length ? 'drive' : F.length ? 'breaker' : 'mide']];
    if (A.length) P.drive = { t: `Mira la pantalla de ${A[0]}`, d: 'Es el equipo que mueve el motor. ¿Qué muestra?', ver: ['tablero', A[0]], ops: [['Muestra un error', 'error'], ['Está apagado', F.length ? 'breaker' : 'sinal'], ['Se ve normal', 'mide']] };
    P.error = { fin: 1, t: 'Anota el código antes de borrarlo', d: 'Tómale foto y búscalo en el manual del variador. Si es sobrecarga, primero revisa si el mecanismo está trabado.', ver: A.length ? ['tablero', A[0]] : null };
    if (F.length) P.breaker = { t: `Mira ${F.slice(0, 3).join(', ')}`, d: fus ? 'Es un portafusible. Sin tensión, saca el fusible y mide continuidad. ¿Está bueno?' : '¿Está abajo o disparado?', ver: ['tablero', F[0]], ops: [[fus ? 'Está fundido' : 'Sí, disparado', 'disparo'], [fus ? 'Está bueno' : 'No, está arriba', A.length ? 'sinal' : 'mide']] };
    P.disparo = { fin: 1, t: fus ? 'Busca por qué se fundió' : 'Busca por qué saltó', d: `${fus ? 'No pongas otro sin revisar.' : 'No lo subas una y otra vez.'} Revisa si el motor está trabado, caliente o con el cable pelado, y mide aislamiento.` };
    P.sinal = { fin: 1, t: 'No le llega alimentación', d: 'Mide a la entrada y a la salida de la protección. Toca en el plano el cable de entrada para ver de dónde viene.', ver: ['circuito', s] };
    P.mide = { t: 'Mide el motor', d: 'Sin tensión y desconectado: las tres bobinas deben medir casi igual entre sí, y ninguna debe dar continuidad a tierra. Gira el eje a mano: no debe estar trabado.', ver: ['circuito', s], ops: [['Mide bien y gira libre', 'orden'], ['Una bobina es distinta', 'cambia'], ['Está trabado', 'mecanica']] };
    P.orden = { fin: 1, t: 'Falta la orden o el cable', d: 'El motor está bien. Revisa el cable y el conector del motor, y qué condición pide la pantalla.', ver: ['circuito', s] };
    P.mecanica = { fin: 1, t: 'El problema es mecánico', d: 'Suelta la transmisión y prueba el motor solo antes de cambiarlo.' };
    if (k === 'variador') { P.mide.t = 'Mide el motor que mueve'; }
    const servo = /servo|encoder|brushless/i.test(`${c.d} ${c.fn}`) || c.cl === 'variador';
    P.cambia = { fin: 1, t: servo ? 'Cambia el motor' : 'Cambia o rebobina el motor', d: `Marca el orden de los cables antes de soltarlos.${k === 'variador' ? ' Busca en el plano la sigla del motor para ver su código.' : cod}` };
  } else if (k === 'fusible') {
    const t = /térmica/i.test(c.d), dos = /2P/.test(c.d);
    P.inicio.ops = [['Listo, empezar', 'mide']];
    P.mide = { t: t ? `Mide ${s}` : dos ? `Mide los dos fusibles de ${s}` : `Mide el fusible de ${s}`, d: `Sin tensión${t ? '' : ` y con ${dos ? 'los fusibles' : 'el fusible'} afuera`}, mide continuidad. Bueno: casi 0 Ω. Infinito: se fundió.`, ver: ['circuito', s], ops: dos ? [['Los dos están buenos', 'sigue'], ['Uno está fundido', 'causa']] : [[t ? 'Da continuidad' : 'Está bueno', 'sigue'], [t ? 'Da infinito' : 'Está fundido', 'causa']] };
    P.causa = { fin: 1, t: t ? 'Se pasó de temperatura' : 'Busca por qué se fundió', d: t ? `Antes de cambiarlo revisa la sonda y lo que da corriente a las resistencias: pudo quedarse pegado.${cod}` : `Antes de poner otro, revisa lo que alimenta: motor trabado o cable pelado. El nuevo debe ser del mismo valor y tipo, nunca más grande.${cod ? `\nPortafusible: ${pide}` : ''}`, ver: ['circuito', s] };
    P.sigue = { fin: 1, t: t ? 'No está abierta' : dos ? 'Los fusibles están bien' : 'El fusible está bien', d: `${t ? 'Eso no prueba a qué temperatura actúa. ' : ''}${dos ? 'Tiene dos líneas de salida. ' : ''}Sigue el cable de salida: tócalo en el plano.`, ver: ['circuito', s] };
  } else if (k === 'proteccion') {
    P.inicio.ops = [['Listo, empezar', 'mira']];
    P.mira = { t: `Mira ${s}`, d: '¿Está abajo o disparado?', ver: ['tablero', s], ops: [['Sí, disparado', 'sube'], ['No, está arriba', 'mide']] };
    P.sube = { t: 'Busca primero qué alimenta', d: `${dependen().length ? `De él dependen: ${dependen().slice(0, 6).join(', ')}.` : 'Sigue su línea de salida en el plano para ver qué alimenta.'} Revisa si hay algo trabado, mojado o con el cable pelado. Después súbelo una sola vez.`, ver: ['circuito', s], ops: [['Vuelve a saltar', 'corto'], ['Se queda arriba', 'vigila']] };
    P.corto = { fin: 1, t: 'Puede haber un corto o una sobrecarga', d: 'No lo subas más. Con todo sin tensión, desconecta las cargas y mídelas una por una contra tierra.' };
    P.vigila = { fin: 1, t: 'Déjalo en observación', d: 'Mide la corriente trabajando y anótala en el reporte. Si se repite, no es casualidad.' };
    P.mide = { t: 'Mide entrada y salida', d: 'Con cuidado y personal autorizado: la tensión debe ser igual arriba y abajo en cada polo.', ver: ['circuito', s], ops: [['Entra y no sale', 'cambia'], ['Entra y sale', 'sigue'], ['No entra', 'antes']] };
    P.cambia = { fin: 1, t: 'Cambia la protección', d: `Del mismo valor y tipo, nunca más grande.${cod}` };
    P.sigue = { fin: 1, t: 'La protección está bien', d: 'Sigue el cable de salida: tócalo en el plano.', ver: ['circuito', s] };
    P.antes = { fin: 1, t: 'El problema viene de antes', d: 'Toca en el plano el cable de entrada: te dice de qué hoja viene.', ver: ['circuito', s] };
  } else if (k === 'resistencia') {
    const otras = Object.keys(D.comps).filter((o) => o !== s && (c.cl ? D.comps[o].cl === k && D.comps[o].t === c.t : o[0] === 'R' && D.comps[o].c && D.comps[o].c === c.c));
    P.inicio.d += ' La plancha debe estar fría.'; P.inicio.ops = [['Listo, empezar', 'mide']];
    P.mide = { t: `Mide ${s}`, d: `Desconéctala de sus dos lados y mide en ohmios: si queda unida a otras, mides el conjunto.${otras.length ? ` Compárala con una igual: ${otras.slice(0, 4).join(', ')}. Deben dar casi lo mismo.` : ' Si da infinito está abierta.'} Mide también contra la carcasa: no debe haber continuidad.`, ver: ['circuito', s], ops: [['Mide bien', 'mando'], ['Abierta, distinta o a tierra', 'cambia']] };
    P.mando = { fin: 1, t: 'La resistencia está bien', d: `Revisa lo que le da corriente: relé, protección y contactor.${alimentan('KF').length ? (c.cl ? ' Su línea pasa por ' : ' En la misma hoja están ') + alimentan('KF').slice(0, 6).join(', ') + '.' : ''}`, ver: ['circuito', s] };
    P.cambia = { fin: 1, t: 'Cambia la resistencia', d: `Limpia el alojamiento antes de meter la nueva.${cod}` };
  } else return null;
  P.entrada = { fin: 1, t: 'Queda la entrada del PLC', d: `El aparato y el cable están bien. Confirma con automatización antes de cambiar el módulo${E ? ` ${E.mod}` : ''}.`, ver: E ? ['tablero', E.mod] : null };
  P.salida = { fin: 1, t: 'Queda la salida del PLC', d: `${S?.led ? 'El LED' : 'La luz'} enciende pero no sale tensión. Confirma con automatización antes de cambiar el módulo${S ? ` ${S.mod}` : ''}.`, ver: S ? ['tablero', S.mod] : null };
  if (D.sinCable) for (const p of Object.values(P)) for (const [a, b] of SIGUE) p.d = p.d.replace(a, b);
  return P;
}
// En los planos escaneados las líneas no se pueden tocar: se siguen con la vista.
const SIGUE = [
  ['Toca en el plano el cable que lo alimenta: se enciende completo y te dice en qué hoja sigue.', 'Sigue en el plano la línea que lo alimenta: la flecha del borde dice en qué hoja continúa.'],
  ['Sigue el cable de salida hacia la carga: tócalo en el plano y se enciende completo.', 'Sigue en el plano la línea de salida hasta la carga.'],
  ['Toca en el plano el cable de entrada para ver de dónde viene.', 'La flecha del borde de la hoja dice de dónde viene.'],
  ['Sigue el cable de salida: tócalo en el plano.', 'Sigue en el plano la línea de salida.'],
  ['Toca en el plano el cable de entrada: te dice de qué hoja viene.', 'La flecha del borde de la hoja dice de dónde viene.'],
];
