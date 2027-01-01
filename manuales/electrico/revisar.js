// Método de revisión. Los pasos son el orden normal para buscar una falla eléctrica;
// los datos (módulo, LED, pin, cable, hoja, código) salen del plano de cada máquina.
// Cada paso: t título, d texto, ver qué mostrar en el plano, ops [[botón, siguiente]].
import { es } from './textos.js';

export const TIPOS = {
  sensor: { t: 'Un sensor no responde', d: 'Detectores, fotocélulas, sondas', es: (s) => s[0] === 'B' },
  valvula: { t: 'Una válvula no actúa', d: 'Electroválvulas', es: (s) => s[0] === 'Y' },
  motor: { t: 'Un motor no gira', d: 'Motores y sus variadores', es: (s, c) => s[0] === 'M' && !/ventilador/i.test(c.d || '') },
  calor: { t: 'No calienta', d: 'Resistencias, relés y sondas', es: (s, c) => s[0] === 'R' || /sonda|termopar|estatico|statico/i.test(c.d || '') || /resistencia|temperatura/i.test(c.fn || '') && 'BK'.includes(s[0]) },
  seguridad: { t: 'Puerta o emergencia', d: 'La máquina no deja arrancar', es: (s, c) => s[0] === 'S' && /seguridad|emergencia/i.test(`${c.d} ${c.fn}`) },
  proteccion: { t: 'Saltó una protección', d: 'Breakers y fusibles', es: (s) => s[0] === 'F' },
};

export function clase(s, c, plc) {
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
  const Q = Object.entries(D.comps).find(([, x]) => /^interruptor general/i.test(x.d || ''))?.[0];
  const junto = (letra, prueba = () => true) => ctx.vecinos.filter((v) => letra.includes(v[0]) && prueba(D.comps[v]));
  const cod = pide ? `\n${pide}` : '';
  const P = {};
  P.inicio = { t: 'Primero, tus manos', d: `Con el tablero abierto trabaja solo personal autorizado. Mirar un LED se hace sin tocar nada. Para tocar, medir continuidad o cambiar una pieza: corta${Q ? ` en ${Q}` : ' la energía'}, pon candado y tarjeta, y comprueba que no hay tensión.`, ver: Q ? ['tablero', Q] : null };
  const cable = (e, sig) => ({ t: `Revisa el cable ${e.w}`, d: `Sin tensión, mide continuidad del cable ${e.w} entre ${s} y el pin ${e.pin} del módulo ${e.mod}. Mira también que los conectores y los bornes estén apretados.`, ver: ['hilo', e.w], ops: [['Hay continuidad', sig], ['No hay continuidad', 'abierto']] });
  P.abierto = { fin: 1, t: 'El cable está abierto', d: 'Busca el punto: conector, borne o tramo que se dobla con el movimiento. Repáralo, cierra y repite la prueba del LED.' };
  const led = (e, d, si, no) => ({ t: `Mira el LED ${e.led} del ${e.mod}`, d, ver: ['tablero', e.mod], ops: [si, no] });
  const inst = en(s, 'maquina') ? ['maquina', s] : ['circuito', s];
  if (k === 'sensor') {
    P.inicio.ops = [['Listo, empezar', 'led']];
    P.led = led(E, `Acciona ${s} (acércale una pieza o muévelo) y mira si ese LED cambia.`, ['Sí cambia', 'llega'], ['No cambia', 'aparato']);
    P.llega = { fin: 1, t: 'La señal llega bien', d: 'El sensor, el cable y la entrada funcionan. Busca en el ajuste del sensor, en la mecánica o en la condición que pide la pantalla.' };
    P.aparato = { t: 'Mira el sensor', d: '¿Está limpio, firme y a buena distancia? Acciónalo y mira la lucecita que trae el propio sensor.', ver: inst, ops: [['Su luz cambia', 'cable'], ['Su luz no cambia', 'alim'], ['Estaba sucio o corrido', 'ajuste']] };
    P.ajuste = { fin: 1, t: 'Límpialo y ajústalo', d: `Fíjalo bien y repite la prueba: el LED ${E.led} del ${E.mod} debe cambiar cada vez.` };
    P.alim = { t: 'Mide si le llega corriente', d: 'Con cuidado y personal autorizado: entre los dos cables de alimentación del sensor debe haber 24 V DC.', ver: ['circuito', s], ops: [['Hay 24 V', 'cambia'], ['No hay 24 V', 'sin24']] };
    P.sin24 = { fin: 1, t: 'El problema está antes del sensor', d: 'Toca en el plano el cable que lo alimenta: se enciende completo y te dice en qué hoja sigue. Revisa el conector, el borne y la protección de 24 V.', ver: ['circuito', s] };
    P.cambia = { fin: 1, t: 'Cambia el sensor', d: `Tiene corriente y no responde.${cod}` };
    P.cable = cable(E, 'entrada');
  } else if (k === 'temperatura') {
    const pt = /pt100/i.test(`${c.d} ${c.t}`) || E && /pt100/i.test(D.comps[E.mod]?.d || '');
    P.inicio.ops = [['Listo, empezar', 'lee']];
    P.lee = { t: 'Mira la temperatura en pantalla', d: 'Compárala con un termómetro de contacto en la plancha.', ver: inst, ops: [['No coincide o salta', 'mide'], ['Coincide', 'bien']] };
    P.bien = { fin: 1, t: 'La sonda está bien', d: `Si no calienta, revisa la resistencia, el relé y el contactor.${junto('RK').length ? ' Están en la misma hoja: ' + junto('RK').slice(0, 8).join(', ') + '.' : ''}` };
    P.mide = { t: 'Mide la sonda', d: pt ? 'Sin tensión y desconectada: una PT100 mide unos 100 Ω a 0 °C y cerca de 110 Ω a temperatura ambiente. Si da infinito está abierta; si da casi 0, en corto.' : 'Sin tensión y desconectada: un termopar debe dar continuidad. Si da infinito está abierto.', ver: ['circuito', s], ops: [['Mide bien', 'conx'], ['Abierta o en corto', 'cambia']] };
    P.conx = { fin: 1, t: 'Revisa el cable y el conector', d: `Un borne flojo cambia la lectura.${E ? ` Llega al ${E.mod}, entrada ${E.pin}.` : ''}`, ver: ['circuito', s] };
    P.cambia = { fin: 1, t: 'Cambia la sonda', d: `Al montarla, que toque el fondo del alojamiento.${cod}` };
  } else if (k === 'seguridad' || k === 'boton') {
    const seg = k === 'seguridad', todos = plc.filter((e) => e.c === s && e.io === 'E'), leds = todos.map((e) => e.led).join(' y ');
    P.inicio.ops = [['Listo, empezar', E ? 'cierra' : 'contacto']];
    P.cierra = { t: seg ? 'Cierra y libera' : 'Pruébalo', d: seg ? `Cierra bien la guarda o gira el hongo para soltarlo. Revisa que ${s} entre completo y no esté golpeado.` : `Presiona ${s}. No debe quedarse pegado.`, ver: en(s, 'mando') ? ['mando', s] : inst, ops: [['Sigue igual', 'led'], ['Ya quedó', 'quedo']] };
    P.quedo = { fin: 1, t: 'Listo', d: seg ? 'Haz el reset. Nunca puentees un interruptor de seguridad para poder trabajar.' : 'Repite la prueba un par de veces.' };
    if (E) P.led = led(E, seg && todos.length > 1 ? `Este aparato usa dos canales: mira los LED ${leds}. Los dos deben cambiar juntos al abrir y cerrar.` : `Acciona ${s} y mira si ese LED cambia.`, ['Sí cambia', 'llega'], ['No cambia', 'contacto']);
    if (todos.length > 1) P.led.t = `Mira los LED ${leds} del ${E.mod}`;
    P.llega = { fin: 1, t: 'La señal llega bien', d: seg ? 'Este aparato está bien. Falta el reset o hay otra guarda abierta: revisa las demás en «Puerta o emergencia».' : 'El pulsador y el cable están bien. Mira qué condición pide la pantalla.' };
    P.contacto = { t: 'Mide el contacto', d: `Sin tensión, mide continuidad en los contactos de ${s} y acciónalo. Debe cambiar claro, sin valores intermedios.`, ver: ['circuito', s], ops: [['Cambia bien', E ? 'cable' : 'abierto'], ['No cambia', 'cambia']] };
    if (E) P.cable = cable(E, 'entrada');
    P.cambia = { fin: 1, t: 'Cambia el aparato', d: `${seg ? 'Usa el mismo modelo y prueba la parada antes de entregar.' : 'Usa el mismo modelo.'}${cod}` };
  } else if (k === 'valvula' || k === 'rele') {
    const v = k === 'valvula';
    P.inicio.ops = [['Listo, empezar', S ? 'led' : 'bobina']];
    if (S) P.led = led(S, `Haz que la máquina lo pida y mira si ese LED enciende. Cuando enciende, el PLC está mandando a ${s}.`, ['Enciende', 'bobina'], ['No enciende', 'condicion']);
    P.condicion = { fin: 1, t: 'El PLC no lo está mandando', d: `${s} no es el problema todavía. Falta una condición: guarda abierta, aire, temperatura o receta. Mira el mensaje de la pantalla.` };
    P.bobina = { t: `Mide en la bobina de ${s}`, d: 'Con cuidado y personal autorizado: cuando la máquina lo pide debe haber 24 V DC en la bobina.', ver: ['circuito', s], ops: [['Hay 24 V y no actúa', v ? 'manual' : 'cambia'], ['No hay 24 V', S ? 'cable' : 'abierto'], ...(v ? [] : [['Actúa, pero no pasa corriente', 'contactos']])] };
    if (S) P.cable = cable(S, 'salida');
    if (v) P.manual = { t: 'Prueba el mando manual', d: 'Con las manos fuera del recorrido, usa el botón manual de la válvula.', ver: inst, ops: [['A mano sí mueve', 'cambia'], ['A mano tampoco', 'aire']] };
    P.aire = { fin: 1, t: 'Busca en el aire', d: 'Mira presión, mangueras dobladas y el cilindro. Sigue con el plano neumático.' };
    P.contactos = { t: 'Mide los contactos', d: 'Compara la tensión de entrada y la de salida de cada contacto de potencia.', ver: ['circuito', s], ops: [['Entra y no sale', 'cambia'], ['Entra y sale', 'carga']] };
    P.carga = { fin: 1, t: 'El relé está bien', d: 'Sigue el cable de salida hacia la carga: tócalo en el plano y se enciende completo.', ver: ['circuito', s] };
    P.cambia = { fin: 1, t: v ? 'Cambia la bobina o la válvula' : 'Cambia el aparato', d: `Recibe la orden y no actúa.${cod}` };
  } else if (k === 'motor' || k === 'variador') {
    const A = k === 'variador' ? [s] : junto('A', (x) => /inverter|accionamiento/i.test(x.d || '')), F = junto('F');
    P.inicio.ops = [['Listo, empezar', A.length ? 'drive' : F.length ? 'breaker' : 'mide']];
    if (A.length) P.drive = { t: `Mira la pantalla de ${A[0]}`, d: 'Es el equipo que mueve el motor. ¿Qué muestra?', ver: ['tablero', A[0]], ops: [['Muestra un error', 'error'], ['Está apagado', F.length ? 'breaker' : 'sinal'], ['Se ve normal', 'mide']] };
    P.error = { fin: 1, t: 'Anota el código antes de borrarlo', d: 'Tómale foto y búscalo en el manual del variador. Si es sobrecarga, primero revisa si el mecanismo está trabado.', ver: A.length ? ['tablero', A[0]] : null };
    if (F.length) P.breaker = { t: `Mira ${F.slice(0, 3).join(', ')}`, d: '¿Está abajo o disparado?', ver: ['tablero', F[0]], ops: [['Sí, disparado', 'disparo'], ['No, está arriba', A.length ? 'sinal' : 'mide']] };
    P.disparo = { fin: 1, t: 'Busca por qué saltó', d: 'No lo subas una y otra vez. Revisa si el motor está trabado, caliente o con el cable pelado, y mide aislamiento.' };
    P.sinal = { fin: 1, t: 'No le llega alimentación', d: 'Mide a la entrada y a la salida de la protección. Toca en el plano el cable de entrada para ver de dónde viene.', ver: ['circuito', s] };
    P.mide = { t: 'Mide el motor', d: 'Sin tensión y desconectado: las tres bobinas deben medir casi igual entre sí, y ninguna debe dar continuidad a tierra. Gira el eje a mano: no debe estar trabado.', ver: ['circuito', s], ops: [['Mide bien y gira libre', 'orden'], ['Una bobina es distinta', 'cambia'], ['Está trabado', 'mecanica']] };
    P.orden = { fin: 1, t: 'Falta la orden o el cable', d: 'El motor está bien. Revisa el cable y el conector del motor, y qué condición pide la pantalla.', ver: ['circuito', s] };
    P.mecanica = { fin: 1, t: 'El problema es mecánico', d: 'Suelta la transmisión y prueba el motor solo antes de cambiarlo.' };
    P.cambia = { fin: 1, t: 'Cambia o rebobina el motor', d: `Marca el orden de los cables antes de soltarlos.${cod}` };
  } else if (k === 'proteccion') {
    P.inicio.ops = [['Listo, empezar', 'mira']];
    P.mira = { t: `Mira ${s}`, d: '¿Está abajo o disparado?', ver: ['tablero', s], ops: [['Sí, disparado', 'sube'], ['No, está arriba', 'mide']] };
    P.sube = { t: 'Busca primero qué alimenta', d: `En su hoja están los aparatos que dependen de él${junto('MRKA').length ? ': ' + junto('MRKA').slice(0, 6).join(', ') : ''}. Revisa si hay algo trabado, mojado o con el cable pelado. Después súbelo una sola vez.`, ver: ['circuito', s], ops: [['Vuelve a saltar', 'corto'], ['Se queda arriba', 'vigila']] };
    P.corto = { fin: 1, t: 'Hay un corto o una sobrecarga', d: 'No lo subas más. Con todo sin tensión, desconecta las cargas y mídelas una por una contra tierra.' };
    P.vigila = { fin: 1, t: 'Déjalo en observación', d: 'Mide la corriente trabajando y anótala en el reporte. Si se repite, no es casualidad.' };
    P.mide = { t: 'Mide entrada y salida', d: 'Con cuidado y personal autorizado: la tensión debe ser igual arriba y abajo en cada polo.', ver: ['circuito', s], ops: [['Entra y no sale', 'cambia'], ['Entra y sale', 'sigue'], ['No entra', 'antes']] };
    P.cambia = { fin: 1, t: 'Cambia la protección', d: `Del mismo valor y tipo, nunca más grande.${cod}` };
    P.sigue = { fin: 1, t: 'La protección está bien', d: 'Sigue el cable de salida: tócalo en el plano.', ver: ['circuito', s] };
    P.antes = { fin: 1, t: 'El problema viene de antes', d: 'Toca en el plano el cable de entrada: te dice de qué hoja viene.', ver: ['circuito', s] };
  } else if (k === 'resistencia') {
    const otras = Object.keys(D.comps).filter((o) => o !== s && o[0] === 'R' && D.comps[o].c && D.comps[o].c === c.c);
    P.inicio.d += ' La plancha debe estar fría.'; P.inicio.ops = [['Listo, empezar', 'mide']];
    P.mide = { t: `Mide ${s}`, d: `Desconectada, mide en ohmios.${otras.length ? ` Compárala con una igual: ${otras.slice(0, 4).join(', ')}. Deben dar casi lo mismo.` : ' Si da infinito está abierta.'} Mide también contra la carcasa: no debe haber continuidad.`, ver: ['circuito', s], ops: [['Mide bien', 'mando'], ['Abierta, distinta o a tierra', 'cambia']] };
    P.mando = { fin: 1, t: 'La resistencia está bien', d: `Revisa lo que le da corriente: relé, protección y contactor.${junto('KF').length ? ' En la misma hoja están ' + junto('KF').slice(0, 6).join(', ') + '.' : ''}`, ver: ['circuito', s] };
    P.cambia = { fin: 1, t: 'Cambia la resistencia', d: `Limpia el alojamiento antes de meter la nueva.${cod}` };
  } else return null;
  P.entrada = { fin: 1, t: 'Queda la entrada del PLC', d: `El aparato y el cable están bien. Confirma con automatización antes de cambiar el módulo${E ? ` ${E.mod}` : ''}.`, ver: E ? ['tablero', E.mod] : null };
  P.salida = { fin: 1, t: 'Queda la salida del PLC', d: `El LED enciende pero no sale tensión. Confirma con automatización antes de cambiar el módulo${S ? ` ${S.mod}` : ''}.`, ver: S ? ['tablero', S.mod] : null };
  return P;
}
