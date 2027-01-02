import { CASOS } from './datos.js?v=4';
import { crearExplora, unToque } from '../../motor3d/explora.js?v=1';
import { crearDibujo } from './dibujo.js?v=3';
const EQUIV = { maquina: 'todo', maquinaF: 'todo', soplo: 'formado', selloF: 'sello', alto: 'sTodo', cubierta: 'sTodo', vuelta: 'salida', tolva: 'sTodo', llenado: 'sTodo', limpia: 'sTodo', revisa: 'sTodo', impresion: 'sTodo', perfora: 'sAvance', troquel: 'sAvance', sobrante: 'sAvance', separa: 'sAvance', pala: 'sAvance' }; // el dibujo no tiene esas zonas
const $ = (q) => document.querySelector(q), panel = $('#panel'), dibujo = vista();
// La máquina en 3D llega después del texto. Las arandelas siguen en dibujo; sin 3D, también la máquina.
function vista() {
  const caja3 = $('#maquina'), plano = $('#dibujo'); let d2, d3, ult = {}, paro = matchMedia('(prefers-reduced-motion:reduce)').matches, sin = false;
  const pinta = () => { const col = !!ult.arandelas; caja3.hidden = sin || col; plano.hidden = !sin && !col; if (sin || col) { d2 ??= crearDibujo(plano); d2.muestra(EQUIV[ult.foco] ? { ...ult, foco: EQUIV[ult.foco], pieza: '' } : ult); d2.para(paro); } if (!col) { caja3.parentNode.classList.remove('columna'); d3?.muestra(ult); } };
  const falla = () => { sin = true; d3?.para(true); d3 = null; document.body.classList.remove('carga'); pinta(); };
  document.body.classList.add('carga'); import('./maquina.js?v=4').then((m) => { d3 = m.crearMaquina(caja3); window.__maq = d3.mira; d3.para(paro); d3.toca(unToque((id) => { if (id && ['inicio', 'parte'].includes(document.body.dataset.modo)) ir(`parte/${id}`); })); pinta(); document.body.classList.remove('carga'); }).catch((e) => { console.warn(e); falla(); });
  caja3.addEventListener('sin3d', falla);
  return { muestra(p) { ult = p; pinta(); }, libre(id, m) { d3?.libre(id, m); }, aislable: (id) => !d3 || d3.aislable(id), puertas(v) { d3?.puertas(v); }, hay: () => !sin, para(v) { paro = v; d2?.para(v); d3?.para(v); }, parado: () => paro };
}
const ic = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6"/></svg>';
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const FICHA = '../../../index.html?v=equipo&id=blister3';
// Cada paso lleva un número fijo para poder decir «estoy en el 34».
const numero = {}; let n = 0; for (const id in CASOS) CASOS[id].pasos.forEach((_, i) => { numero[`${id}/${i + 1}`] = ++n; });
let zona; // undefined = formado · 's' = sellado
let revisado = []; // lo que la persona marcó como revisado en esta visita

const boton = (t, s, a, c = '') => `<button data-ir="${a}" class="${c}"><b>${t}</b><span>${s}</span></button>`;
const ir = (h) => { location.hash = h; };
function aviso(t) { const a = $('#aviso'); a.textContent = t; a.classList.add('ver'); clearTimeout(aviso.r); aviso.r = setTimeout(() => a.classList.remove('ver'), 2600); }
const lugar = (id) => window.PARTES_EQUIPO?.EQUIPOS.blister3.partes.find((p) => p.id === id)?.foco || 'maquina';
const X = crearExplora({ equipo: 'blister3', panel, aviso, ver: (id) => dibujo.muestra({ foco: lugar(id), libre: 1 }), modo: (id, m) => dibujo.libre(id, m), modos: (id) => dibujo.aislable(id) });
const visto = (x) => { if (x && !revisado.includes(x)) revisado.push(x); };

function inicio() {
  revisado = []; document.body.dataset.modo = 'inicio'; $('#donde').textContent = 'Ficha de la Blister 3'; $('#elige').hidden = true; dibujo.muestra({ foco: 'maquina', inicio: zona || 'f' });
  const de = (f, z) => Object.entries(CASOS).filter(([, c]) => c.zona === z && f(c)).map(([id, c]) => boton(c.n, c.s, id + '/1')).join('');
  panel.innerHTML = `<div class="entra">${X.casa({ abre: inicio.abre, guias: `<div class="zonas" role="group" aria-label="Estación"><button data-zona="" aria-pressed="${!zona}">Formado</button><button data-zona="s" aria-pressed="${!!zona}">Sellado</button></div>
<div class="lista">${de((c) => !c.oculto && !c.trabajo && !c.guia, zona)}</div><p class="rotulo">Voy a hacer un trabajo</p><div class="lista">${de((c) => c.trabajo, zona)}</div>
<p class="rotulo">Quiero entenderla</p><div class="lista">${zona ? boton('Cómo sella', 'Del aluminio al blíster cerrado, en 7 pasos', 'sella/1', 'fuerte') : boton('Cómo forma', 'Del rollo al alvéolo, en 7 pasos', 'funciona/1', 'fuerte')}${boton('Recorrer la máquina completa', 'Del rollo al blíster cortado, en 14 paradas', 'recorre/1')}</div>`, pie: 'Sale del manual de la máquina y de los reportes de turno de agosto a diciembre de 2026. El 3D sigue las medidas y las figuras del manual; las piezas internas y los movimientos son aproximados. Solo para la Blister 3.' })}</div>`; X.prende();
}

function paso(id, i) {
  const c = CASOS[id], p = c.pasos[i], ult = i === c.pasos.length - 1, clave = `${id}/${i + 1}`;
  document.body.dataset.modo = 'paso'; $('#donde').textContent = c.padre ? CASOS[c.padre].n : 'Todas las fallas'; dibujo.muestra(p);
  const el = $('#elige'); el.hidden = !p.elige;
  if (p.elige) el.innerHTML = [0, 2, 4].map((k) => p.elige.slice(k, k + 2)).map(([v, t]) => `<button data-col="${v}" aria-pressed="${v === p.arandelas}">${t}</button>`).join('');
  const hojas = [p.pag, p.pag2].filter(Boolean).map((x) => `<button data-hoja="${x}">${ic}Manual, pág. ${x}</button>`).join('') + (p.ir ? `<button data-ir="${p.ir[1]}/1">${p.ir[0]}</button>` : '');
  const ops = (p.opciones || []).map(([t, s, a]) => boton(t, s, a === '>' ? `${id}/${i + 2}` : a[0] === '@' ? a : a + '/1')).join('');
  const previo = `<button class="previo" data-volver aria-label="Paso anterior"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button>`;
  const sig = p.opciones ? '<button class="sigue" data-bajar hidden>Ver opciones</button>' : p.fin === 2 ? '<button class="sigue" data-ir="">Ver las fallas</button>' : p.fin ? '<button class="sigue" data-ir="@fin">Terminé</button>'
    : p.prueba ? `<button class="si" data-ir="@fin">Ya quedó</button><button class="sigue" data-ir="${ult ? '@sigue' : `${id}/${i + 2}`}" data-visto>Sigue igual</button>` : `<button class="sigue" data-ir="${ult ? '@sigue' : `${id}/${i + 2}`}" data-visto>${p.seguro ? 'Listo' : 'Siguiente'}</button>`;
  panel.innerHTML = `<div class="entra${p.seguro ? ' seguro' : ''}"><p class="cuenta">${c.pasos.length > 1 ? `${i + 1} de ${c.pasos.length} · ` : ''}paso #${numero[clave]}</p><h2 tabindex="-1">${p.t}</h2><p>${p.d}</p>
${p.haz ? `<ol class="haz">${p.haz.map((h) => `<li>${h}</li>`).join('')}</ol>` : ''}${ops ? `<div class="lista elegir">${ops}</div>` : ''}
${p.nota ? `<p class="nota">${p.nota}</p>` : ''}${p.duda ? `<p class="nota"><b>Por confirmar.</b> ${p.duda}</p>` : ''}${hojas ? `<div class="paginas">${hojas}</div>` : ''}
${p.hist ? `<section class="planta"><b>Ya pasó en esta máquina</b><dl>${p.hist.map(([f, t, r]) => `<dt>${f}</dt><dd data-reporte="${r}">${t}</dd>`).join('')}</dl></section>` : ''}</div><nav>${previo}${sig}</nav>`;
}

function final(bien, id, i) {
  const c = CASOS[id], p = c.pasos[i]; document.body.dataset.modo = 'paso'; $('#donde').textContent = 'Todas las fallas'; $('#elige').hidden = true; dibujo.muestra({ foco: c.zona ? 'sTodo' : 'todo', inicio: c.zona || 'f' });
  const antes = revisado.filter((x) => x !== p.hecho), mayus = (s) => s[0].toUpperCase() + s.slice(1);
  const txt = c.trabajo || CASOS[c.padre]?.trabajo ? `Blister 3: ${c.rep}.${p.hecho ? ` Resultado: ${p.hecho}.` : ''} T: ___ min`
    : `Blister 3: llamado por ${c.rep}.${antes.length ? ` Se revisó ${antes.join(', ')}.` : ''} ${bien ? `Se corrigió con: ${p.hecho || '___'}. Valor que quedó: ___. Queda operativa.` : 'No se resolvió. Queda pendiente: ___.'} T: ___ min`;
  panel.innerHTML = `<div class="entra"><h2 tabindex="-1">${bien ? 'Listo. Déjalo escrito' : 'Hasta aquí llega la guía'}</h2><p>${bien ? 'Así el próximo turno lo resuelve más rápido. Completa los espacios y cópialo.' : 'Avisa al líder con lo que ya revisaste. Eso ahorra repetir todo.'}</p>
<textarea aria-label="Texto para el reporte">${esc(mayus(txt))}</textarea><div class="paginas"><button data-copiar>Copiar texto</button><a href="../../../reporte.html">Abrir el reporte</a></div>
${bien ? '' : `<p class="rotulo">Lo que más ha aparecido al final</p><div class="lista">${boton('Revisar las arandelas', 'Partidas o mal puestas', c.zona ? 'arandelasSello/1' : 'arandelas/1')}${boton('Ver si está a tiempo', 'La marca del punto cero', c.zona ? 'tiempoSello/1' : 'tiempo/1')}</div>`}</div>
<nav><button class="previo" data-volver aria-label="Volver"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><button class="sigue" data-ir="">Ver las fallas</button></nav>`;
}

// Si las respuestas quedan debajo de la pantalla, un botón lleva hasta ellas.
function asoma() { const b = panel.querySelector('[data-bajar]'), o = panel.querySelector('.elegir'); if (b && o) { b.hidden = true; b.hidden = o.getBoundingClientRect().top + 60 < innerHeight - 74; } }
panel.addEventListener('scroll', asoma, { passive: true }); addEventListener('resize', asoma);

function ruta() {
  const [id, k, f] = decodeURIComponent(location.hash.slice(1)).split('/'), c = Object.hasOwn(CASOS, id) && CASOS[id], i = Math.trunc(+k) - 1;
  if (c) zona = c.zona;
  X.cierra();
  if (id === 'parte' && k) { zona = undefined; document.body.dataset.modo = 'parte'; $('#donde').textContent = 'Blister 3'; $('#elige').hidden = true; X.ficha(k); X.existe(k).then((s) => { if (!s) ir(''); }).catch(() => {}); }
  else if (!c) { if (id) history.replaceState(null, '', location.pathname); inicio(); }
  else if (!c.pasos[i]) { location.replace(`#${id}/1`); return; }
  else if (c.rep && (f === 'listo' || f === 'pendiente')) final(f === 'listo', id, i); else paso(id, i);
  document.title = (c ? c.n + ' · ' : '') + 'Blister 3 · Guía de formado y sellado'; panel.scrollTop = 0; asoma();
  document.querySelector('#xpuertas').hidden = document.body.dataset.modo !== 'inicio' || !dibujo.hay(); if (ruta.ya) panel.querySelector('h2,h1')?.focus({ preventScroll: true }); ruta.ya = 1;
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset, aqui = decodeURIComponent(location.hash.slice(1)).split('/');
  if (d.zona !== undefined) { zona = d.zona || undefined; inicio.abre = true; const y = panel.scrollTop; inicio(); panel.firstElementChild.classList.remove('entra'); panel.scrollTop = y; panel.querySelector(`[data-zona="${d.zona}"]`).focus({ preventScroll: true }); return; }
  if (d.visto !== undefined) visto(CASOS[aqui[0]]?.pasos[aqui[1] - 1]?.hecho);
  if (d.ir !== undefined) { if (d.ir === '@fin') ir(`${aqui[0]}/${aqui[1]}/listo`); else if (d.ir === '@sigue') ir(`${aqui[0]}/${aqui[1]}/pendiente`); else ir(d.ir); }
  else if (d.volver !== undefined) { const [id, k, f] = aqui; if (f) ir(`${id}/${k}`); else if (+k > 1) ir(`${id}/${k - 1}`); else ir(CASOS[id]?.padre ? CASOS[id].padre + '/1' : ''); }
  else if (d.bajar !== undefined) panel.querySelector('.elegir').scrollIntoView({ block: 'center', behavior: 'smooth' });
  else if (d.hoja) { const h = $('#hoja'), m = h.querySelector('img'); h.querySelector('b').textContent = `Manual B 1240, pág. ${d.hoja} del PDF`; m.alt = `Página ${d.hoja} del manual de manejo`; m.src = `paginas/${d.hoja}.webp`; h.showModal(); h.lastElementChild.scrollTo(0, 0); }
  else if (d.col) { dibujo.muestra({ arandelas: d.col, elige: 1 }); b.parentNode.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', x === b)); }
  else if (d.copiar !== undefined) { const t = panel.querySelector('textarea'); (navigator.clipboard?.writeText(t.value) || Promise.reject()).then(() => aviso('Copiado')).catch(() => { t.select(); aviso('Mantén presionado el texto para copiarlo'); }); }
});
$('#atras').onclick = () => { const id = decodeURIComponent(location.hash.slice(1)).split('/')[0], c = CASOS[id]; if (!c) location.href = FICHA; else ir(c.padre ? c.padre + '/1' : ''); };
const pausa = $('#pausa'), pintaPausa = () => { const q = dibujo.parado(); pausa.setAttribute('aria-pressed', q); pausa.querySelector('span').textContent = q ? 'Mover' : 'Parar'; pausa.querySelector('path').setAttribute('d', q ? 'M8 5l11 7-11 7z' : 'M8 5v14M16 5v14'); };
pausa.onclick = () => { dibujo.para(!dibujo.parado()); pintaPausa(); }; pintaPausa();
$('#hoja button').onclick = () => $('#hoja').close(); $('#hoja').onclick = (e) => { if (e.target === e.currentTarget) e.target.close(); };
addEventListener('hashchange', ruta); ruta();
window.__guia = { CASOS, numero };

{ const b = document.querySelector('#xpuertas'); b.onclick = () => { const q = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', q); b.textContent = q ? 'Poner puertas' : 'Quitar puertas'; dibujo.puertas(!q); }; }
