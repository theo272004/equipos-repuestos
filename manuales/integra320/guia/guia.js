import { EST, RECORRE, REV, CADA, ACEITE, CHOCA } from './datos.js?v=1';
import { crearExplora, unToque } from '../../motor3d/explora.js?v=1';
import { PASOS } from './pasos.js?v=1';
const $ = (q) => document.querySelector(q), panel = $('#panel'), caja = $('#maquina'), DESP = '../../repuestos/index.html?equipo=integra320#integra320', HOJAS = '../../repuestos/pasos/integra320/', FICHA = '../../../index.html?v=equipo&id=integra320';
const quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const ic = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6"/></svg>', icP = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9"/></svg>';
const atrasB = '<button class="previo" data-volver aria-label="Volver"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button>';

/* ───── La máquina: llega después del texto ───── */
let M3, ult = { foco: 'maquina' }, paro = quieto, paseo = 0;
const muestra = (p) => { ult = p; M3?.muestra(p); };
document.body.classList.add('carga');
import('./maquina.js?v=2').then((m) => {
  M3 = m.crearMaquina(caja); window.__maq = M3.mira; M3.para(paro); M3.muestra({ ...ult, dura: 1 }); document.body.classList.remove('carga');
  M3.toca(unToque((e) => { if (!e) return; const p = ['inicio', 'parte'].includes(document.body.dataset.modo) && M3.parte(e); ir(p ? `parte/${p}` : `est/${e}`); })); M3.alTocar(() => { clearInterval(paseo); $('#pista').classList.add('ya'); }); pasea();
}).catch((e) => { console.warn(e); falla(); });
function falla() { document.body.classList.remove('carga'); M3 = null; clearInterval(paseo); caja.hidden = true; $('#pausa').hidden = true; $('#pista').hidden = true; const p = $('#espera'); p.style.display = 'grid'; p.textContent = 'Este equipo no puede mostrar el 3D. La guía sigue funcionando.'; }
caja.addEventListener('sin3d', falla);
// En el celular la máquina entera queda pequeña: la cámara la recorre por partes hasta que la toquen.
function pasea() { clearInterval(paseo); if (quieto || paro || document.body.dataset.modo !== 'inicio' || !M3 || innerWidth > innerHeight) return; const L = ['paseo1', 'paseo2', 'paseo3', 'paseo4', 'maquina']; let i = 0; paseo = setInterval(() => { if (!document.hidden) muestra({ foco: L[i++ % L.length], dura: 2600 }); }, 5200); }

const ir = (h) => { location.hash = h; }, cada = (h) => (h === 'M6' ? '6 meses' : `${h} horas`);
const boton = (t, s, a, c = '') => `<button data-ir="${a}" class="${c}"><b>${t}</b><span>${s}</span></button>`;
function aviso(t) { const a = $('#aviso'); a.textContent = t; a.classList.add('ver'); clearTimeout(aviso.r); aviso.r = setTimeout(() => a.classList.remove('ver'), 2600); }
// Qué estaciones y qué revisiones del manual van con cada parte de la ficha.
const ESTP = { rollos: ['rollos', 'empalme'], precalienta: ['precalienta'], forma: ['forma'], avance: ['avance', 'arrastre', 'arco'], alimenta: ['alimenta', 'cepillos', 'enrasa'], camara: ['camara'], aluminio: ['aluminio'], sella: ['sella'], corta: ['corta'], ventosas: ['ventosas'], cinta: ['cinta', 'rechazo'], electrico: ['armario', 'pantalla'] };
const lugar = (id) => window.PARTES_EQUIPO?.EQUIPOS.integra320.partes.find((p) => p.id === id)?.foco || 'maquina';
const X = crearExplora({ equipo: 'integra320', panel, aviso, ver: (id) => muestra({ foco: lugar(id), libre: 1 }), modo: (id, m) => M3?.libre(id, m), modos: (id) => !M3 || M3.aislable(id),
  extra: (id) => (ESTP[id] || []).map((k) => `<button data-xir="est/${k}">${EST[k].n}: cómo es y qué revisar</button>${EST[k].cod ? `<a href="${DESP}/c/${EST[k].cod}">${icP}Despiece y códigos</a>` : ''}`).join('') });
const duda = (t) => (t ? `<p class="nota"><b>Por confirmar.</b> ${t}</p>` : '');

function inicio() {
  document.body.dataset.modo = 'inicio'; $('#donde').textContent = 'Ficha de la Integra320'; muestra({ foco: 'maquina' });
  panel.innerHTML = `<div class="entra">${X.casa({ guias: `<div class="lista">${boton('Cómo trabaja', `Del rollo al blíster, en ${RECORRE.length} paradas`, 'recorre/1', 'fuerte')}${boton('Qué revisar', 'Cada cuántas horas y en qué punto', 'revisa')}${boton('Las estaciones', 'Elige una y mírala de cerca', 'est')}<button data-salta="${DESP}"><b>Buscar una pieza</b><span>Despiece y códigos</span></button></div>`, pie: 'El 3D sale de las láminas del catálogo y del manual de calibrado. Las medidas y los movimientos son aproximados y el blíster es un ejemplo. Las puertas se quitan al acercarte.' })}</div>`; X.prende();
  pasea();
}
function enlaces(id) { const e = EST[id]; return `<div class="enlaces">${e.paso ? `<button data-hoja="${e.paso}">${ic}${e.pt}<small>pág. ${e.paso}</small></button>` : ''}${e.pag ? `<button data-hoja="${e.pag}">${ic}${e.pagT}<small>pág. ${e.pag}</small></button>` : ''}${e.cod ? `<a href="${DESP}/c/${e.cod}">${icP}Piezas de esta estación</a>` : ''}${e.cod2 ? `<a href="${DESP}/c/${e.cod2[0]}">${icP}Piezas: ${e.cod2[1].toLowerCase()}</a>` : ''}</div>`; }
const fila = (r, con) => boton(r[3], con ? EST[r[2]].n : `Cada ${cada(r[1])}`, `rev/${r[0]}`);
const revisiones = (id) => { const L = REV.filter((r) => r[2] === id); return L.length ? `<h3>Qué revisar aquí</h3><div class="lista">${L.map((r) => fila(r)).join('')}</div>` : ''; };

function parada(i) {
  const id = RECORRE[i], e = EST[id]; document.body.dataset.modo = 'paso'; $('#donde').textContent = 'Cómo trabaja'; muestra({ foco: id });
  panel.innerHTML = `<div class="entra"><p class="cuenta">${i + 1} de ${RECORRE.length}</p><h2 tabindex="-1">${e.n}</h2><p>${e.d}</p>${e.nota ? `<p class="nota">${e.nota}</p>` : ''}${duda(e.duda)}${enlaces(id)}</div><nav>${atrasB}<button class="sigue" data-ir="${i + 1 < RECORRE.length ? `recorre/${i + 2}` : ''}">${i + 1 < RECORRE.length ? 'Siguiente' : 'Terminar'}</button></nav>`;
}
function estacion(id) {
  const e = EST[id]; document.body.dataset.modo = 'paso'; $('#donde').textContent = 'Las estaciones'; muestra({ foco: e.sin ? 'maquina' : id });
  panel.innerHTML = `<div class="entra${e.seguro ? ' seguro' : ''}"><h2 tabindex="-1">${e.n}</h2><p>${e.d}</p>${e.nota ? `<p class="nota">${e.nota}</p>` : ''}${duda(e.duda)}${enlaces(id)}${revisiones(id)}</div>`;
}
function estaciones() {
  document.body.dataset.modo = 'paso'; $('#donde').textContent = 'Inicio'; muestra({ foco: 'planta' }); const G = [['Atrás', ['rollos', 'empalme', 'precalienta', 'forma', 'arco', 'avance', 'armario', 'frio']], ['Por debajo', ['cruce']], ['Adelante', ['alimenta', 'cepillos', 'enrasa', 'camara', 'pantalla', 'aluminio', 'sella', 'arrastre', 'corta', 'ventosas', 'cinta', 'rechazo']]];
  panel.innerHTML = `<div class="entra"><h2 tabindex="-1">Las estaciones</h2><p>También puedes tocarlas en la máquina.</p>${G.map(([t, L]) => `<h3>${t}</h3><div class="lista">${L.map((id) => { const n = REV.filter((r) => r[2] === id).length; return boton(EST[id].n, n ? `${n} ${n === 1 ? 'revisión' : 'revisiones'} del manual` : 'Ver cómo es', `est/${id}`); }).join('')}</div>`).join('')}</div>`;
}
function revisa(h) {
  document.body.dataset.modo = 'paso'; $('#donde').textContent = 'Inicio'; muestra({ foco: 'maquina' }); const L = REV.filter((r) => String(r[1]) === String(h));
  // El manual pide sumar las revisiones de los intervalos que dividen exacto (pág. 63).
  const suma = h === 'M6' ? [] : CADA.filter((x) => x !== 'M6' && x < h && h % x === 0);
  panel.innerHTML = `<div class="entra"><h2 tabindex="-1">Qué revisar</h2><p>¿Cuántas horas de trabajo van?</p><div class="horas" role="group" aria-label="Cada cuánto">${CADA.map((x) => `<button data-horas="${x}" aria-pressed="${String(x) === String(h)}">${x === 'M6' ? '6 meses' : `${x} h`}</button>`).join('')}</div>
<div class="lista">${L.map((r) => fila(r, 1)).join('')}</div>${suma.length ? `<p class="pie">A las ${h} horas toca también lo de ${suma.join(', ').replace(/, (\d+)$/, ' y $1')}. Lo dice el manual, pág. 63.</p>` : ''}</div>`;
}
function revision(r) {
  const [p, h, id, t, gr, punto, oil] = r, L = REV.filter((x) => x[1] === h), i = L.indexOf(r), sig = L[i + 1], e = EST[id], ch = CHOCA[p], luz = [116, 132].includes(p); document.body.dataset.modo = 'paso'; $('#donde').textContent = `Cada ${cada(h)}`; muestra({ foco: e.sin ? 'maquina' : p === 121 ? 'formaM' : id, pieza: gr, punto });
  panel.innerHTML = `<div class="entra"><p class="cuenta">${e.n} · ${i + 1} de ${L.length}</p><h2 tabindex="-1">${t}</h2><p class="nota">${luz ? 'Esta se hace con la máquina encendida y caliente. Solo personal autorizado.' : id === 'armario' ? 'Solo personal autorizado. Corta la energía y bloquéala antes de abrir.' : 'Antes: para la máquina y bloquéala. Ojo con lo caliente.'}</p>
<ol class="haz">${PASOS[p].map((x) => `<li>${esc(x)}</li>`).join('')}</ol>${ch ? `<p class="nota"><b>El manual se contradice.</b> La tabla pide ${ACEITE[ch[0]]} y el paso pide grasa ${ch[1]}. Confírmalo antes de aplicar.</p>` : oil ? `<p class="nota">Lleva ${ACEITE[oil]}.</p>` : ''}${duda(e.sin ? e.duda : '')}
<div class="enlaces"><button data-hoja="${p}">${ic}Ver el dibujo con los números<small>pág. ${p}</small></button><button data-copiar="${esc(`Integra320: ${t[0].toLowerCase() + t.slice(1)} (${e.n.toLowerCase()}, cada ${cada(h)}, manual pág. ${p}). Resultado: ___. T: ___ min`)}">${ic}Copiar para el reporte</button></div>${e.sin ? '' : '<p class="pie">El punto en ámbar es aproximado. Para la pieza exacta, manda el dibujo.</p>'}</div><nav>${atrasB}<button class="sigue" data-ir="${sig ? `rev/${sig[0]}` : `revisa/${h}`}">${sig ? 'Siguiente' : 'Ver la lista'}</button></nav>`;
}

function ruta() {
  const [a, b] = decodeURIComponent(location.hash.slice(1)).split('/'), r = a === 'rev' && REV.find((x) => x[0] === +b); clearInterval(paseo); X.cierra(); let t = 'Integra320 · Guía en 3D';
  if (a === 'parte' && b) { document.body.dataset.modo = 'parte'; $('#donde').textContent = 'Integra320'; X.ficha(b); X.existe(b).then((s) => { if (!s) ir(''); }).catch(() => {}); } else if (a === 'recorre' && RECORRE[b - 1]) { parada(b - 1); t = EST[RECORRE[b - 1]].n; } else if (a === 'est' && Object.hasOwn(EST, b ?? '')) { estacion(b); t = EST[b].n; } else if (a === 'est') estaciones(); else if (r) { revision(r); t = r[3]; } else if (a === 'revisa') revisa(b === 'M6' ? b : CADA.includes(+b) ? +b : 300); else { if (a) history.replaceState(null, '', location.pathname); inicio(); }
  $('#xpuertas').hidden = document.body.dataset.modo !== 'inicio' || caja.hidden; document.title = t.startsWith('Integra') ? t : `${t} · Integra320`; panel.scrollTop = 0; if (ruta.ya) panel.querySelector('h2,h1')?.focus({ preventScroll: true }); ruta.ya = 1;
}
const arriba = () => { const [a, b] = decodeURIComponent(location.hash.slice(1)).split('/'); if (!a) return null; if (a === 'rev') { const r = REV.find((x) => x[0] === +b); return `revisa/${r[1]}`; } if (a === 'est' && b) return 'est'; return ''; };
document.addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.ir !== undefined) ir(d.ir); else if (d.salta) location.href = d.salta;
  else if (d.horas) { history.replaceState(null, '', `#revisa/${d.horas}`); const y = panel.scrollTop; revisa(d.horas === 'M6' ? 'M6' : +d.horas); panel.firstElementChild.classList.remove('entra'); panel.scrollTop = y; panel.querySelector(`[data-horas="${d.horas}"]`).focus({ preventScroll: true }); }
  else if (d.volver !== undefined) { const [a, k] = location.hash.slice(1).split('/'); if (a === 'recorre') ir(+k > 1 ? `recorre/${k - 1}` : ''); else { const r = REV.find((x) => x[0] === +k), L = REV.filter((x) => x[1] === r[1]), i = L.indexOf(r); ir(i ? `rev/${L[i - 1][0]}` : `revisa/${r[1]}`); } }
  else if (d.hoja) { const h = $('#hoja'), m = h.querySelector('img'); h.querySelector('b').textContent = `Manual de calibrado, pág. ${d.hoja}`; m.alt = `Página ${d.hoja} del manual de calibrado`; m.src = `${HOJAS}${d.hoja}.webp`; h.showModal(); h.lastElementChild.scrollTo(0, 0); }
  else if (d.copiar) (navigator.clipboard?.writeText(d.copiar) || Promise.reject()).then(() => aviso('Copiado. Pégalo en el reporte')).catch(() => aviso('No se pudo copiar'));
});
$('#atras').onclick = () => { const a = arriba(); if (a === null) location.href = FICHA; else ir(a); };
const pausa = $('#pausa'), pinta = () => { pausa.setAttribute('aria-pressed', paro); pausa.querySelector('span').textContent = paro ? 'Mover' : 'Parar'; pausa.querySelector('path').setAttribute('d', paro ? 'M8 5l11 7-11 7z' : 'M8 5v14M16 5v14'); };
pausa.onclick = () => { paro = !paro; M3?.para(paro); pinta(); pasea(); }; pinta();
$('#hoja button').onclick = () => $('#hoja').close(); $('#hoja').onclick = (e) => { if (e.target === e.currentTarget) e.target.close(); };
addEventListener('hashchange', ruta); ruta();
window.__guia = { EST, RECORRE, REV, CADA, PASOS };

{ const b = $('#xpuertas'); b.onclick = () => { const q = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', q); b.textContent = q ? 'Poner puertas' : 'Quitar puertas'; M3?.puertas(!q); }; }
