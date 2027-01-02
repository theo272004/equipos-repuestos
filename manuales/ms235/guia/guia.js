import { RECORRE } from './datos.js?v=1';
import { crearExplora, unToque } from '../../motor3d/explora.js?v=1';
const $ = (q) => document.querySelector(q), panel = $('#panel'), caja = $('#maquina'), FICHA = '../../../index.html?v=equipo&id=ms235', GEMELO = '../../../gemelo-ms235.html', quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;
const ir = (h) => { location.hash = h; }; let aR; function aviso(t) { const a = $('#aviso'); a.textContent = t; a.classList.add('ver'); clearTimeout(aR); aR = setTimeout(() => a.classList.remove('ver'), 2600); }
let M3, ult = { foco: 'maquina' }, paro = quieto; const muestra = (p) => { ult = p; M3?.muestra(p); };
document.body.classList.add('carga');
import('./maquina.js?v=1').then((m) => m.crearMaquina(caja)).then((x) => {
  M3 = x; window.__maq = x.mira; x.para(paro); x.muestra({ ...ult, dura: 1 }); document.body.classList.remove('carga'); x.toca(unToque((id) => { if (id) ir(`parte/${id}`); })); $('#xpuertas').hidden = document.body.dataset.modo !== 'inicio';
}).catch((e) => { console.warn(e); falla(); });
function falla() { document.body.classList.remove('carga'); M3 = null; caja.hidden = $('#pausa').hidden = $('#pista').hidden = $('#xpuertas').hidden = true; const p = $('#espera'); p.style.display = 'grid'; p.textContent = 'Este equipo no puede mostrar el 3D. El buscador y el historial sí funcionan.'; }
caja.addEventListener('sin3d', falla); caja.addEventListener('pointerdown', () => $('#pista').classList.add('ya'));

const lugar = (id) => window.PARTES_EQUIPO?.EQUIPOS.ms235.partes.find((p) => p.id === id)?.foco || 'maquina', paso = (id) => RECORRE.findIndex((r) => r[0] === id) + 1;
const X = crearExplora({ equipo: 'ms235', panel, aviso, ver: (id) => muestra({ foco: lugar(id), libre: 1 }), modo: (id, m) => M3?.libre(id, m), modos: (id) => !M3 || M3.aislable(id),
  extra: (id) => `${paso(id) ? `<button data-xir="recorre/${paso(id)}">Cómo trabaja esta parte</button>` : ''}<a href="${GEMELO}?pieza=${id}">Desarmarla pieza por pieza</a>${['armario', 'fotocelula', 'soldadura', 'motor'].includes(id) ? '<a href="../../electrico/index.html#ms235">Plano eléctrico</a>' : ''}` });
function inicio() {
  document.body.dataset.modo = 'inicio'; $('#donde').textContent = 'Ficha de la MS235'; muestra({ foco: 'maquina' });
  panel.innerHTML = `<div class="entra">${X.casa({ guias: `<div class="xguias"><button data-xir="recorre/1">Cómo trabaja, en ${RECORRE.length} paradas</button><a href="${GEMELO}">Desarmar, medir y seguir cables</a><a href="../../electrico/index.html#ms235">Plano eléctrico</a></div>`, pie: 'Las piezas salen del catálogo, del manual de calibrado y del plano eléctrico. Los tamaños son aproximados y los tiempos del movimiento también.' })}</div>`; X.prende();
}
function parada(i) {
  const [foco, pieza, t, d, nota] = RECORRE[i], ult = i === RECORRE.length - 1, p = window.PARTES_EQUIPO?.EQUIPOS.ms235.partes.some((q) => q.id === foco); document.body.dataset.modo = 'paso'; $('#donde').textContent = 'Cómo trabaja'; muestra({ foco });
  panel.innerHTML = `<div class="entra"><p class="cuenta">${i + 1} de ${RECORRE.length}</p><h2 tabindex="-1">${t}</h2><p>${d}</p>${nota ? `<p class="nota">${nota}</p>` : ''}${p ? `<div class="paginas"><button data-xir="parte/${foco}">Qué ha pasado aquí</button></div>` : ''}</div><nav><button class="previo" data-xir="${i ? `recorre/${i}` : ''}" aria-label="Volver"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><button class="sigue" data-xir="${ult ? '' : `recorre/${i + 2}`}">${ult ? 'Terminar' : 'Siguiente'}</button></nav>`;
}
function ruta() {
  const [a, b] = decodeURIComponent(location.hash.slice(1)).split('/'); X.cierra();
  if (a === 'parte' && b) { document.body.dataset.modo = 'parte'; $('#donde').textContent = 'MS235'; X.ficha(b); X.existe(b).then((s) => { if (!s) ir(''); }).catch(() => {}); } else if (a === 'recorre' && RECORRE[b - 1]) parada(b - 1); else { if (a) history.replaceState(null, '', location.pathname); inicio(); }
  $('#xpuertas').hidden = document.body.dataset.modo !== 'inicio' || caja.hidden; panel.scrollTop = 0; if (ruta.ya) panel.querySelector('h2,h1')?.focus({ preventScroll: true }); ruta.ya = 1;
}
$('#atras').onclick = () => { if (location.hash.length > 1) ir(''); else location.href = FICHA; };
const pausa = $('#pausa'), pinta = () => { pausa.setAttribute('aria-pressed', paro); pausa.querySelector('span').textContent = paro ? 'Mover' : 'Parar'; pausa.querySelector('path').setAttribute('d', paro ? 'M8 5l11 7-11 7z' : 'M8 5v14M16 5v14'); }; pausa.onclick = () => { paro = !paro; M3?.para(paro); pinta(); }; pinta();
$('#xpuertas').onclick = (e) => { const b = e.currentTarget, q = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', q); b.textContent = q ? 'Poner puertas' : 'Quitar puertas'; M3?.puertas(!q); };
addEventListener('hashchange', ruta); ruta();
