import { es, plano, terminos } from './textos.js?v=2';
import { TIPOS, clase, ruta } from './revisar.js?v=3';

// id: [nombre, fichas en la app, textos propios]. "ej" son ejemplos de búsqueda.
const MAQ = {
  ms235: ['MS235', ['ms235'], {}], ml642: ['ML642', ['eq-125334003'], {}], stickpack: ['Stick Pack', ['eq-17334008'], {}],
  blister3: ['Blister 3', ['blister3'], { ej: 'Q11, DI02 05, DO06277 o el borne 062.01', hojas: 'El número de la sigla es el grupo: +062-Q11 está en las hojas +062.', maq: ['Las tomas de la vía de llenado', 'Qué se conecta en cada una'], nota: 'Plano escaneado: se pueden tocar las líneas que llegan a un borne con número; las demás se siguen con la vista. Al PDF le faltan las hojas +1000 (asignación del PLC) y las listas de materiales S_1 y S_2.' }],
  fx30: ['FX30', ['eq-16336008', 'eq-16336009'], { ej: 'SERV1, X5 o E1/2', hojas: 'Toca una hoja para verla completa.', nota: 'El fabricante no dibujó el tablero por dentro: los aparatos se ubican en el plano.' }],
};
const COLORES = { black: '#1d2729', blue: '#1c6ea4', orange: '#e8791c', yellow: '#7a9a2b', brown: '#7b4a2a', white: '#b9c0bd', grey: '#8b9496', red: '#b3261a', green: '#3b8a4b', violet: '#7a4fa0', pink: '#d77fa1' };
const $ = (s) => document.querySelector(s), esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const panel = $('#panel'), lienzo = $('#lienzo'), capa = $('#capa'), img = $('#hoja'), svg = $('#marcas'), q = $('#q');
const quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;
let D, sel = {}, hojaAct = -1, vista = { k: 1, x: 0, y: 0 }, anim = 0;
const datos = {};

/* ───── Datos ───── */
async function carga(id) {
  if (!datos[id]) datos[id] = fetch(`datos/${id}.json?v=3`).then((r) => { if (!r.ok) throw Error(r.status); return r.json(); }).then(prepara).catch((e) => { delete datos[id]; throw e; });
  return datos[id];
}
function prepara(d) {
  for (const e of d.plc) { const c = d.comps[e.c]; if (!c) continue; if (e.simbolo) (c.sim ??= []).push(e.simbolo); c.fn ??= e.d; if (e.d && !(c.fns ??= []).includes(e.d)) c.fns.push(e.d); }
  d.porHoja = Object.fromEntries(d.hojas.map((h, i) => [h.n, i]));
  d.red = {}; // hilo → [[hoja, tramo]]
  d.hojas.forEach((h, i) => (h.w || []).forEach((w) => w.n.forEach((n) => (d.red[n] ??= []).push([i, w]))));
  for (const e of d.plc) if (e.w) (d.ioHilo ??= {})[e.w] = e;
  const tab = (q) => d.hojas[q[0]].k === 'tablero'; // con varias vistas del tablero, primero la más ampliada
  for (const c of Object.values(d.comps)) if (c.cl) c.p = [...c.p.filter(tab).sort((a, b) => b[3] * b[4] - a[3] * a[4]), ...c.p.filter((q) => !tab(q))];
  d.sinCable = d.plc.every((e) => !e.w); // el plano no da número de cable: solo bornes
  d.ind = Object.entries(d.comps).map(([s, c]) => ({ s, c, a: limpia(s), e: limpia(base(s)), b: plano([s, ...(c.sim || []), ...(c.fns || []).flatMap((f) => [f, es(f)]), c.d, es(c.d), c.m].join(' ')), z: plano([c.t, c.c, ...(c.mas || []).flatMap((m) => [m.t, m.c, m.d])].join(' ')) }));
  return d;
}
const limpia = (t) => plano(t).replace(/[^a-z0-9]/g, '');
const base = (s) => s.replace(/^\+\w+-/, ''); // +062-Q11 → Q11
const esBorne = (s) => base(s).split('-').pop()[0] === 'X' && D.comps[s]?.cl !== 'sensor';
const llave = (e) => e.led || e.pin || e.direccion;
const grupo = (s) => { const g = s.match(/^\+\w+(?=-)/)?.[0]; return (g && D.hojas.find((h) => h.n.startsWith(`${g}/`) && h.k === 'circuito')) || null; };
const tablero = () => { for (const k of ['tablero', 'mando', 'circuito']) { const i = D.hojas.findIndex((h) => h.k === k); if (i > -1) return i; } return 0; };
const bus = (n) => /^(\d{1,2}|PE.*)$/.test(n) || D.id === 'fx30' && /^(L[+\-12]|24VDC)$/.test(n) || D.sinCable && /:(PE|ES|TA|UPS|L-|\d*(L[+\-\d]|N1))/.test(n);
const corto = (n) => (D.sinCable ? n.split(':').pop() : n);
const tipoH = (i) => D.hojas[i].k;
const posiciones = (s, ...k) => (D.comps[s]?.p || []).filter((p) => k.includes(tipoH(p[0])));
const ES_CIRC = ['circuito', 'libres'];
const nombreHoja = (i) => { const h = D.hojas[i]; return ['circuito', 'libres'].includes(h.k) ? `Hoja ${h.n}` : { tablero: 'Tablero', maquina: 'Máquina', mando: 'Mandos', plc: 'PLC', bornes: 'Bornes', ayuda: 'Ayuda' }[h.k] || h.n; };
const funcion = (s) => { const c = D.comps[s]; return es(c?.fn) || es(c?.d) || es(grupo(s)?.t) || ''; };
const voltaje = (w, n) => /24V/i.test(w?.k || '') || D.id === 'fx30' && /^(L\+|24VDC)$/.test(n) || D.sinCable && /L\+/.test(n) ? '24 V' : D.id === 'fx30' && /^[12]$/.test(n) ? 'Ethernet' : /GND/i.test(w?.k || '') || D.id === 'fx30' && n === 'L-' || D.sinCable && /:L-/.test(n) ? '0 V' : '';
const colorDe = (k) => COLORES[(k || '').toLowerCase().match(/[a-z]+/)?.[0]] || '';
const nat = (a, b) => a.localeCompare(b, 'es', { numeric: true });

function vecinos(s) { // siglas de las mismas hojas de circuito, primero las unidas por un cable
  const cables = hilosDe(s).filter((h) => !bus(h.n)), m = new Map();
  for (const h of cables) for (const [, w] of D.red[h.n] || []) w.c.forEach((c) => c !== s && m.set(c, 2));
  for (const p of posiciones(s, 'circuito')) for (const [o, c] of Object.entries(D.comps)) if (o !== s && !/^X\d+$/.test(o) && !(c.cl && esBorne(o)) && c.p.some((r) => r[0] === p[0])) m.has(o) || m.set(o, 1);
  return [...m].sort((a, b) => b[1] - a[1] || nat(a[0], b[0]));
}
function hilosDe(s) {
  const m = new Map();
  D.hojas.forEach((h) => (h.w || []).forEach((w) => { if (w.c.includes(s) && !w.x) w.n.forEach((n) => m.has(n) || m.set(n, { n, w })); }));
  for (const e of D.plc) if (e.c === s && e.w && !m.has(e.w)) m.set(e.w, { n: e.w, w: D.red[e.w]?.[0]?.[1] });
  return [...m.values()].sort((a, b) => bus(a.n) - bus(b.n) || nat(a.n, b.n));
}

/* ───── Hoja con acercamiento ───── */
const caja = () => lienzo.getBoundingClientRect();
function pone() { capa.style.setProperty('--k', vista.k); capa.style.transform = `translate(${vista.x}px,${vista.y}px) scale(${vista.k})`; }
function limita(v) {
  const c = caja(), m = 60;
  v.k = Math.min(9, Math.max(entera().k * .8, v.k));
  v.x = Math.min(c.width - m, Math.max(m - D.ancho * v.k, v.x)); v.y = Math.min(c.height - m, Math.max(m - D.alto * v.k, v.y)); return v;
}
function entera() { const c = caja(), b = innerWidth > 860 ? 26 : 8, k = Math.max(.05, Math.min((c.width - 2 * b) / D.ancho, (c.height - 2 * b) / D.alto)); return { k, x: (c.width - D.ancho * k) / 2, y: (c.height - D.alto * k) / 2 }; }
function hacia(v, ya) {
  cancelAnimationFrame(anim); if (ya || quieto) { vista = v; return pone(); }
  const a = { ...vista }, t0 = performance.now(), dur = 520;
  const paso = (t) => { const f = Math.min(1, (t - t0) / dur), e = 1 - (1 - f) ** 3; for (const i in v) vista[i] = a[i] + (v[i] - a[i]) * e; pone(); if (f < 1) anim = requestAnimationFrame(paso); };
  anim = requestAnimationFrame(paso);
}
function encuadra(r, holgura, ya) { // r en puntos de la hoja
  const c = caja(), e = entera(); if (!c.width || !c.height) return;
  const k = Math.min(Math.max(e.k, Math.min(c.width / (r[2] + holgura * 2), c.height / (r[3] + holgura * 1.3))), 5), v = { k, x: c.width / 2 - (r[0] + r[2] / 2) * k, y: c.height / 2 - (r[1] + r[3] / 2) * k };
  const fija = (p, tam, hueco) => (tam <= hueco ? (hueco - tam) / 2 : Math.min(10, Math.max(hueco - tam - 10, p)));
  v.x = fija(v.x, D.ancho * k, c.width); v.y = fija(v.y, D.alto * k, c.height); hacia(v, ya);
}
const S = (t, a) => `<${t} ${Object.entries(a).map(([k, v]) => `${k}="${v}"`).join(' ')}/>`;
const rectS = (r, c, m = 0) => S('rect', { class: c, x: r[0] - m, y: r[1] - m, width: r[2] + 2 * m, height: r[3] + 2 * m, rx: 2 });
const union = (L) => { const x = Math.min(...L.map((r) => r[0])), y = Math.min(...L.map((r) => r[1])); return [x, y, Math.max(...L.map((r) => r[0] + r[2])) - x, Math.max(...L.map((r) => r[1] + r[3])) - y]; };

/** Muestra una hoja. op: {s: sigla, r: rectángulo principal, h: hilo, otros: [rect], texto} */
function muestra(i, op = {}) {
  const h = D.hojas[i], nueva = hojaAct !== i; sel = { i, ...op };
  capa.style.width = `${D.ancho}px`; capa.style.height = `${D.alto}px`; svg.setAttribute('viewBox', `0 0 ${D.ancho} ${D.alto}`);
  if (nueva) { hojaAct = i; capa.classList.add('carga'); img.src = `hojas/${D.id}/${i + 1}.webp`; img.alt = `${nombreHoja(i)}: ${es(h.t)}`; const listo = () => hojaAct === i && capa.classList.remove('carga'); img.decode().then(listo, listo); }
  let g = '', foco = op.r ? [op.r] : [];
  const tramos = op.h ? (h.w || []).filter((w) => w.n.includes(op.h)) : [];
  if (op.r) g += `<path class="velo ${ES_CIRC.includes(h.k) ? 'suave' : ''}" d="M0 0H${D.ancho}V${D.alto}H0ZM${op.r[0] - 2} ${op.r[1] - 2}v${op.r[3] + 4}h${op.r[2] + 4}v${-op.r[3] - 4}Z"/>`;
  for (const [, c] of Object.entries(D.comps)) for (const p of c.p) if (p[0] === i) g += rectS(p.slice(1), 'toque');
  for (const r of h.r || []) g += rectS(r.slice(1), 'toque ref');
  if (tramos.length) {
    const limpio = tramos.filter((w) => !w.x), d = limpio.flatMap((w) => w.s.map((s) => `M${s[0]} ${s[1]}L${s[2]} ${s[3]}`)).join('');
    g += `<path class="cable" d="${d}"/><path class="corre" d="${d}"/>`;
    foco = [...foco, ...limpio.flatMap((w) => w.s.map((s) => [s[0], s[1], s[2] - s[0], s[3] - s[1]]))];
  }
  if (op.h) for (const p of D.hilos[op.h] || []) if (p[0] === i) { g += rectS(p.slice(1), 'otro', 1); foco.push(p.slice(1)); }
  for (const r of op.otros || []) g += rectS(r, 'otro', 1);
  if (op.r) g += rectS(op.r, 'foco', 1) + rectS(op.r, 'onda', 1);
  svg.innerHTML = g;
  $('#letrero').innerHTML = `<b>${esc(nombreHoja(i))}</b>${h.t ? ` · ${esc(es(h.t))}` : ''}`;
  if (foco.length) encuadra(union(foco), op.r && !op.h ? (ES_CIRC.includes(h.k) ? 120 : 105) : 50, nueva); else if (op.zona) encuadra(op.zona, 4, nueva); else if (op.texto !== 'quieto') hacia(entera(), nueva);
}
const verHilo = (n, i) => { const en = [...new Set([...(D.red[n] || []).filter(([, w]) => !w.x).map((x) => x[0]), ...(D.hilos[n] || []).map((x) => x[0])])]; if (en.length) muestra(i !== undefined && en.includes(i) ? i : en[0], { h: n }); return en; };
function verSigla(s, k, n = 0) {
  const P = posiciones(s, ...(k === 'circuito' ? ES_CIRC : [k])); if (!P.length) return false;
  const p = P[n % P.length]; muestra(p[0], { s, r: p.slice(1), otros: P.filter((o) => o !== p && o[0] === p[0]).map((o) => o.slice(1)) }); return true;
}
const verPaso = (v) => v && (v[0] === 'hoja' ? (muestra(D.porHoja[v[1]], { zona: v[2] }), true) : v[0] === 'hilo' ? verHilo(v[1]) : verSigla(v[1], v[0]) || verSigla(v[1], 'circuito') || verSigla(v[1], 'tablero'));

/* ───── Toques, arrastre y pellizco ───── */
const dedos = new Map(); let arrastre = 0, previo = null;
const centro = () => { const L = [...dedos.values()], x = L.reduce((a, d) => a + d.x, 0) / L.length, y = L.reduce((a, d) => a + d.y, 0) / L.length; return { x, y, d: L.length > 1 ? Math.hypot(L[0].x - L[1].x, L[0].y - L[1].y) : 0 }; };
function acerca(f, x, y) { const k = Math.min(9, Math.max(entera().k * .8, vista.k * f)), r = k / vista.k; return limita({ k, x: x - (x - vista.x) * r, y: y - (y - vista.y) * r }); }
lienzo.addEventListener('pointerdown', (e) => { if (!D) return; cancelAnimationFrame(anim); lienzo.setPointerCapture(e.pointerId); if (!dedos.size) arrastre = 0; dedos.set(e.pointerId, { x: e.clientX, y: e.clientY }); previo = centro(); });
lienzo.addEventListener('pointermove', (e) => {
  if (!D) return; if (!dedos.has(e.pointerId)) { const t = tocado(e); lienzo.classList.toggle('toca', !!t); lienzo.title = t ? (t.s ? `${t.s} · ${funcion(t.s)}` : t.h ? `${D.sinCable ? 'Borne' : 'Cable'} ${t.h}` : `Ir a la hoja ${t.ref}`) : ''; return; }
  dedos.set(e.pointerId, { x: e.clientX, y: e.clientY }); const c = centro(), b = caja(); arrastre += Math.hypot(c.x - previo.x, c.y - previo.y) + Math.abs(c.d - previo.d);
  if (arrastre < 5) return; lienzo.classList.add('mueve');
  vista.x += c.x - previo.x; vista.y += c.y - previo.y; if (c.d && previo.d) vista = acerca(c.d / previo.d, c.x - b.left, c.y - b.top); limita(vista); previo = c; pone();
});
const suelta = (e) => { if (!dedos.delete(e.pointerId)) return; lienzo.classList.remove('mueve'); if (dedos.size) { previo = centro(); arrastre = 99; return; } if (e.type === 'pointerup' && arrastre < 7) { const t = tocado(e); if (t) abre(t); } };
lienzo.addEventListener('pointerup', suelta); lienzo.addEventListener('pointercancel', suelta);
lienzo.addEventListener('wheel', (e) => { if (!D) return; e.preventDefault(); cancelAnimationFrame(anim); const b = caja(); vista = acerca(Math.exp(-e.deltaY * (e.deltaMode ? .05 : .0016)), e.clientX - b.left, e.clientY - b.top); pone(); }, { passive: false });
lienzo.addEventListener('keydown', (e) => { const m = { ArrowLeft: [60, 0], ArrowRight: [-60, 0], ArrowUp: [0, 60], ArrowDown: [0, -60] }[e.key], c = caja(); if (m) { e.preventDefault(); vista.x += m[0]; vista.y += m[1]; limita(vista); pone(); } else if ('+-'.includes(e.key)) hacia(acerca(e.key === '+' ? 1.5 : .66, c.width / 2, c.height / 2)); });
$('#zoom').addEventListener('click', (e) => { const z = +e.target.closest('button')?.dataset.z; if (!D || Number.isNaN(z)) return; const c = caja(); hacia(z ? acerca(z, c.width / 2, c.height / 2) : entera()); });
function tocado(e) {
  const b = caja(), x = (e.clientX - b.left - vista.x) / vista.k, y = (e.clientY - b.top - vista.y) / vista.k, m = (e.pointerType === 'mouse' ? 4 : 15) / vista.k, i = hojaAct, h = D.hojas[i]; if (!h) return;
  const dist = (r) => Math.max(r[0] - x, x - r[0] - r[2], 0) + Math.max(r[1] - y, y - r[1] - r[3], 0);
  let mejor, d = m; const prueba = (r, t) => { const q = dist(r) + Math.sqrt(r[2] * r[3]) * .002; if (q < d) { d = q; mejor = t; } };
  for (const [s, c] of Object.entries(D.comps)) for (const p of c.p) if (p[0] === i) prueba(p.slice(1), { s });
  for (const r of h.r || []) prueba(r.slice(1), { ref: r[0].split('.')[0], h: sel.h });
  for (const [n, L] of Object.entries(D.hilos)) for (const p of L) if (p[0] === i) prueba(p.slice(1), { h: n });
  if (mejor) return mejor;
  for (const w of h.w || []) if (!w.x) for (const s of w.s) { const q = dist([s[0], s[1], s[2] - s[0], s[3] - s[1]]); if (q < d) { d = q; mejor = { h: w.n.find((n) => !n.startsWith('PE')) || w.n[0] }; } }
  return mejor;
}
function abre(t) { if (t.ref) { const i = D.porHoja[t.ref]; if (t.h && (D.red[t.h] || []).some((x) => x[0] === i)) { muestra(i, { h: t.h }); return; } ir('hoja', t.ref); } else if (t.s) ir(t.s); else { const i = hojaAct, mismo = location.hash === destino('hilo', t.h); ultimaHoja = i; if (mismo) muestra(i, { h: t.h }); else ir('hilo', t.h); } }
let ultimaHoja;

/* ───── Paneles ───── */
const destino = (...p) => `#${[D.id, ...p].map(encodeURIComponent).join('/')}`;
const dir = (...p) => p.map(encodeURIComponent).join('/');
const ir = (...p) => { location.hash = destino(...p); };
// a: destino ya escrito ('falla/motor') o sus partes ['hoja', '+062/1'].
const fila = (a, t, d, izq) => `<button class="fila" data-ir="${esc(Array.isArray(a) ? dir(...a) : a)}">${izq ? `<i>${izq}</i>` : ''}<span><b>${t}</b>${d ? `<small>${d}</small>` : ''}</span></button>`;
const filaS = (s, marca = (x) => x) => { const c = D.comps[s], f = es(c.fn), d = es(c.d); return fila([s], marca(esc(f || d || es(grupo(s)?.t) || 'Ver en el plano')), f ? esc(d) : '', marca(esc(s))); };
function pinta(html, foco = true) { panel.innerHTML = html; panel.scrollTop = 0; if (foco) { const h = panel.querySelector('h1'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } } }
const pedido = (c) => [c.m, c.t].filter(Boolean).join(' ') + (c.c ? ` · código ${c.c}` : '');

function inicio(foco) {
  const x = MAQ[D.id][2], tab = D.hojas.findIndex((h) => h.k === 'tablero'), maq = D.hojas.findIndex((h) => h.k === 'maquina'), man = D.hojas.findIndex((h) => h.k === 'mando');
  muestra(tablero());
  pinta(`<h1>¿Qué está pasando?</h1><p class="sub">Toca la falla y te llevo, paso a paso, hasta el punto exacto.</p>
<div class="dos">${Object.entries(TIPOS).filter(([, t]) => deTipo(t).length).map(([k, t]) => fila(`falla/${k}`, t.t, t.d)).join('')}</div>
<h2>Quiero ubicarme</h2><div class="lista">${tab > -1 ? fila(['hoja', D.hojas[tab].n], 'El tablero por dentro', 'Toca cualquier aparato') : ''}${maq > -1 ? fila(['hoja', D.hojas[maq].n], ...(x.maq || ['Los sensores en la máquina', 'Dónde va cada uno'])) : ''}${man > -1 ? fila(['hoja', D.hojas[man].n], 'Botones y pantalla', '') : ''}${fila('hojas', 'Todos los circuitos', `${D.hojas.filter((h) => h.k === 'circuito').length} hojas, por tema`)}</div>
<p class="nota">Plano ${esc(D.ref)} del fabricante. <a href="../../${esc(D.pdf)}" target="_blank" rel="noopener">Abrir el PDF</a>${x.nota ? `<br>${esc(x.nota)}` : ''}</p>`, foco);
}
const deTipo = (t) => Object.keys(D.comps).filter((s) => D.comps[s].p.length && t.es(s, D.comps[s]) && clase(s, D.comps[s], D.plc) !== 'otro').sort((a, b) => (D.comps[b].fn ? 1 : 0) - (D.comps[a].fn ? 1 : 0) || nat(a, b));
function falla(k) {
  const t = TIPOS[k], L = deTipo(t); const m = D.hojas.findIndex((h) => h.k === 'maquina'); muestra(k === 'sensor' && m > -1 && !MAQ[D.id][2].maq ? m : tablero());
  pinta(`<button class="atras" data-ir="">‹ Todas las fallas</button><h1>${t.t}</h1><p class="sub">¿Cuál es? Si no sabes la sigla, guíate por lo que hace.</p><div class="lista">${L.map((s) => filaS(s)).join('')}</div>`);
}
function hojas() {
  const otras = D.hojas.some((h) => h.k === 'ayuda') ? [...D.hojas.filter((h) => h.k === 'ayuda'), ...D.hojas.filter((h) => h.k === 'bornes')] : [];
  muestra(D.hojas.findIndex((h) => h.k === 'circuito'));
  pinta(`<button class="atras" data-ir="">‹ Inicio</button><h1>Circuitos</h1><p class="sub">${esc(MAQ[D.id][2].hojas || 'El número de la sigla es la hoja: KM44.4 está en la hoja 44, columna 4.')}</p><div class="lista">${D.hojas.filter((h) => h.k === 'circuito').map((h) => fila(['hoja', h.n], esc(es(h.t)), '', h.n)).join('')}</div>${otras.length ? `<h2>Luces de error, direcciones y conectores</h2><div class="lista">${otras.map((h) => fila(['hoja', h.n], esc(es(h.t)), '', h.n)).join('')}</div>` : ''}`);
}
function hoja(n) {
  const i = D.porHoja[n]; if (i === undefined) return inicio(); const h = D.hojas[i]; muestra(i);
  const L = Object.keys(D.comps).filter((s) => D.comps[s].p.some((p) => p[0] === i)).sort(nat), circ = h.k === 'circuito' || h.k === 'ayuda' || h.k === 'bornes' && MAQ[D.id][2].maq, C = D.hojas.filter((x) => x.k === h.k), j = C.indexOf(h);
  pinta(`<button class="atras" data-ir="${circ ? 'hojas' : ''}">‹ ${circ ? 'Circuitos' : 'Inicio'}</button><h1>${esc(es(h.t))}</h1><p class="sub">${h.k === 'ayuda' ? `Hoja ${esc(h.n)}. Acércala para leerla.` : circ ? `Hoja ${esc(h.n)}. Toca ${D.sinCable ? 'una línea que llegue a un borne' : 'un cable para seguirlo'} o una sigla para abrirla.` : 'Toca una sigla en el dibujo o búscala aquí.'}</p>
${C.length > 1 ? `<div class="dos">${[[C[j - 1], '‹ Anterior'], [C[j + 1], 'Siguiente ›']].map(([x, t]) => (x ? fila(['hoja', x.n], t, esc(es(x.t))) : '<span></span>')).join('')}</div>` : ''}
${h.duda ? `<p class="nota">Por confirmar: ${esc(h.duda)}</p>` : ''}${L.length ? `<h2>${L.length} ${L.length === 1 ? 'aparato' : 'aparatos'} en esta hoja</h2><div class="lista">${L.map((s) => filaS(s)).join('')}</div>` : ''}`);
}
const LUGAR = { tablero: 'En el tablero', maquina: 'En la máquina', mando: 'En los mandos', circuito: 'En el plano', bornes: 'En los bornes', plc: 'En el PLC' };
function aparato(s) {
  const c = D.comps[s], lug0 = Object.keys(LUGAR).filter((k) => posiciones(s, ...(k === 'circuito' ? ES_CIRC : [k])).length), lug = lug0.length > 1 ? lug0.filter((k) => k !== 'plc') : lug0, io = D.plc.filter((e) => e.c === s), mod = D.plc.filter((e) => e.mod === s).sort((a, b) => a.led - b.led || nat(`${a.io}${llave(a)}`, `${b.io}${llave(b)}`)), libre = (e) => c.cl && e.d === 'Reserva' && !e.c;
  if (lug.length) verSigla(s, lug[0]); const V = vecinos(s), H = hilosDe(s), k = clase(s, c, D.plc), m = !c.cl && s.match(/^[A-Z]+(\d+[A-Z]?)\.(\d+)/), g = c.cl && grupo(s), luces = D.plc.some((e) => e.led);
  const fis = lug.some((l) => ['tablero', 'maquina', 'mando'].includes(l));
  const cerca2 = V.filter((v) => v[1] === 2), resto = V.filter((v) => v[1] === 1 && !/^A12|^X/.test(v[0]));
  const chip = ([v]) => `<button data-ir="${esc(dir(v))}">${esc(v)}<small>${esc(es(D.comps[v].d).split(' (')[0].slice(0, 24))}</small></button>`;
  pinta(`<h1 class="sigla">${esc(s)}</h1><p class="grande">${(c.fns || []).map((f) => esc(es(f))).join('<br>') || esc(es(c.d) || (g ? `Parte del grupo ${g.n.split('/')[0]}: ${es(g.t)}` : 'Sin descripción en el plano'))}</p>${c.fns && c.cl && c.d ? `<p class="sub">${esc(es(c.d))}${c.ubic ? ` · también marcada ${esc(c.ubic)}` : ''}</p>` : ''}
${lug.length ? `<div class="donde" role="group" aria-label="Dónde está">${lug.map((l, j) => { const n = posiciones(s, ...(l === 'circuito' ? ES_CIRC : [l])).length; return `<button data-lugar="${l}" data-n="0" aria-pressed="${!j}">${LUGAR[l]}<small>${n > 1 ? `${n} puntos` : '&nbsp;'}</small></button>`; }).join('')}</div>` : ''}
${!fis && lug.length && D.hojas.some((h) => h.k === 'tablero') ? '<p class="nota" style="margin-top:10px">El fabricante no dibujó su puesto en el tablero ni en la máquina.</p>' : ''}
${k !== 'otro' ? `<button class="ir" data-ir="${esc(dir(s, 'revisar', 'inicio'))}">Revisar paso a paso</button>` : ''}${c.ayuda ? `<div class="lista" style="margin-top:8px">${fila(['hoja', c.ayuda], 'Qué significan sus luces', 'Tabla de errores del fabricante')}</div>` : ''}
${io.length ? `<h2>${luces ? 'Su luz en el PLC' : 'Su señal en el PLC'}</h2><div class="lista">${io.map((e) => fila([e.mod, 'led', llave(e)], e.led ? `LED ${e.led} del módulo ${esc(e.mod)}` : `${e.io === 'S' ? 'Salida' : 'Entrada'} ${esc(llave(e))} de ${esc(e.mod)}`, e.led ? `${e.io === 'S' ? 'Salida' : 'Entrada'} ${esc([e.byte, e.bit].filter(Boolean).join('.'))} · pin ${esc(e.pin)} · cable ${esc(e.w)}` : [esc(es(e.d)), e.w && `cable ${esc(e.w)}`, e.simbolo && `símbolo ${esc(e.simbolo)}`].filter(Boolean).join(' · '))).join('')}</div>` : ''}
${mod.length ? `<h2>${luces ? 'Qué significa cada LED' : 'Qué llega a cada punto'}</h2><div class="lista">${mod.filter((e) => !libre(e)).map((e) => `<button class="fila" id="led${esc(llave(e))}" data-ir="${esc(D.comps[e.c] ? dir(e.c) : dir('hoja', D.hojas[e.h].n))}"><i>${e.led ? 'LED ' : ''}${esc(llave(e))}</i><span><b>${esc(es(e.d))}</b><small>${[esc(e.c) || `Hoja ${esc(D.hojas[e.h].n)}`, e.w && `cable ${esc(e.w)}`, esc(e.simbolo)].filter(Boolean).join(' · ')}</small></span></button>`).join('')}</div>${mod.some(libre) ? `<p class="nota" style="margin-top:8px">De reserva: ${mod.filter(libre).map((e) => esc(llave(e))).join(', ')}</p>` : ''}` : ''}
${H.length ? `<h2>${D.sinCable ? 'Sus bornes' : 'Sus cables'}</h2><div class="fichas">${H.map(({ n, w }) => `<button class="hilo" style="--color:${colorDe(w?.k) || '#8b9496'}" data-ir="${esc(dir('hilo', n))}">${esc(D.sinCable ? n.replace(':', ' · ') : n)}${voltaje(w, n) ? `<small>${voltaje(w, n)}</small>` : ''}</button>`).join('')}</div>` : ''}
${c.rama ? `<h2>Alimenta a</h2><div class="fichas">${c.rama.map((v) => chip([v])).join('')}</div>` : ''}${cerca2.length ? `<h2>Conectado con</h2><div class="fichas">${cerca2.map(chip).join('')}</div>` : ''}
${resto.length ? `<h2>En la misma hoja</h2><div class="fichas">${resto.slice(0, 14).map(chip).join('')}</div>` : ''}
${c.d && (!c.cl || c.t || c.c) ? `<h2>Para pedirlo</h2><dl>${[['Qué es', es(c.d)], ['Marca', c.m], ['Referencia', c.t], ['Código del fabricante', c.c]].filter((x) => x[1]).map(([a, b]) => `<dt>${a}</dt><dd>${esc(b)}</dd>`).join('')}</dl>${(c.mas || []).map((x) => `<p class="nota" style="margin-top:8px">Con: ${esc([es(x.d), x.m, x.t, x.c].filter(Boolean).join(' · '))}</p>`).join('')}<button class="ir claro" data-copia="${esc(`${s} ${MAQ[D.id][0]}: ${[es(c.d), pedido(c)].filter(Boolean).join(', ')}`)}">Copiar para pedirlo</button>` : ''}
${m && D.porHoja[m[1]] !== undefined ? `<p class="nota">La sigla ya te dice dónde buscar: <b>${esc(s)}</b> es hoja ${esc(m[1])}, columna ${esc(m[2])}.</p>` : ''}${g ? `<h2>Su grupo</h2><div class="lista">${D.hojas.filter((h) => h.k === 'circuito' && h.n.startsWith(`${g.n.split('/')[0]}/`)).map((h) => fila(['hoja', h.n], esc(es(h.t)), '', h.n)).join('')}</div>` : ''}${[c.duda, ...io.map((e) => e.duda)].filter(Boolean).map((t) => `<p class="nota">Por confirmar: ${esc(t)}</p>`).join('')}`);
}
function hilo(n) {
  const en = verHilo(n, ultimaHoja); ultimaHoja = undefined; if (!en.length) return inicio();
  const R = (D.red[n] || []), io = D.ioHilo?.[n], C = [...new Set([...R.flatMap(([, w]) => w.c), ...(io ? [io.c, io.mod] : [])])].sort(nat), B = [...new Set(R.flatMap(([, w]) => w.b.filter((b) => b[1] === n || !/^\d+$/.test(b[1]) || bus(n)).map((b) => b.join(' : '))))].filter((b) => b.endsWith(` : ${n}`)), k = R.find(([, w]) => w.k)?.[1];
  const txt = { Ethernet: 'Cable de red entre el PLC y el accionamiento', '24 V': 'Alimentación de 24 V', '0 V': 'Retorno de 0 V' }[voltaje(k, n)] || (corto(n).startsWith('PE') ? 'Cable de tierra' : io ? es(io.d) : /L\d|^[UVW] \(/.test(n) ? 'Cable de fuerza' : D.sinCable ? 'Línea que pasa por este borne' : 'Cable de señal');
  pinta(`<h1 class="sigla">${D.sinCable ? `Borne ${esc(corto(n))}` : `Cable ${esc(n)}`}</h1>${D.sinCable ? `<p class="sub">Regleta ${esc(n.split(':')[0])}</p>` : ''}<p class="grande">${esc(txt)}</p>${k?.k ? `<p class="sub">Color en el plano: ${esc(COLOR(k.k))}</p>` : ''}
<h2>Aparece en</h2><div class="fichas">${en.map((i) => `<button data-hilo="${esc(n)}" data-h="${i}">${esc(nombreHoja(i))}${tipoH(i) === 'bornes' ? `<small>${esc(D.hojas[i].n.split('-')[0])}</small>` : ''}</button>`).join('')}</div>
${C.length ? `<h2>Une estos aparatos</h2><div class="lista">${C.filter((s) => D.comps[s]).slice(0, 40).map((s) => filaS(s)).join('')}</div>` : ''}
${B.length ? `<h2>Bornes donde puedes medirlo</h2><div class="fichas">${B.map((b) => `<button data-ir="${esc(dir(b.split(' ')[0]))}">${esc(b)}</button>`).join('')}</div>` : ''}
${/^(24|0) V/.test(voltaje(k, n)) || /L\d/.test(n) ? '<p class="nota">Este cable lleva corriente a varios aparatos. Medir con tensión es solo para personal autorizado.</p>' : ''}`);
}
const COLOR = (k) => k.replace(/black/i, 'negro').replace(/blue/i, 'azul').replace(/orange/i, 'naranja').replace(/yellow/i, 'amarillo').replace(/green/i, 'verde').replace(/brown/i, 'marrón').replace(/white/i, 'blanco').replace(/gr[ea]y/i, 'gris').replace(/red/i, 'rojo').replace(/24Vdc/i, ' 24 V').replace(/GND/i, ' 0 V').replace(/\//g, ' ').replace(/\s+/g, ' ');
function revisa(s, id) {
  const c = D.comps[s], P = ruta(s, { D, c, plc: D.plc, vecinos: vecinos(s).map((v) => v[0]), unidos: vecinos(s).filter((v) => v[1] === 2).map((v) => v[0]), en: (x, k) => posiciones(x, k).length > 0, pide: pedido(c) }), p = P?.[id]; if (!p) return aparato(s);
  if (!verPaso(p.ver)) verSigla(s, 'circuito') || verSigla(s, 'tablero');
  pinta(`<button class="atras" data-ir="${esc(dir(s))}">‹ ${esc(s)} · ${esc([c.cl === 'valvula' && 'Electroválvula', funcion(s)].filter(Boolean).join(': '))}</button><div class="${p.fin ? 'fin' : ''}"><h1>${esc(p.t)}</h1>${p.d.split('\n').map((t) => `<p class="grande">${esc(t)}</p>`).join('')}</div>
<div class="ops">${p.fin ? `<button class="ir" data-ir="${esc(dir(s))}">Ver ${esc(s)}</button><button class="ir claro" data-ir="${esc(dir(s, 'revisar', 'inicio'))}">Empezar otra vez</button>` : p.ops.map(([t, n], i) => `<button class="ir ${id === 'inicio' && !i ? '' : 'claro'}" data-ir="${esc(dir(s, 'revisar', n))}">${esc(t)}</button>`).join('')}</div>`);
}

/* ───── Búsqueda ───── */
function busca(txt) {
  const T = terminos(txt), junto = limpia(txt), exacto = plano(txt).trim(), R = []; if (!junto) return [];
  const pal = plano(txt).trim().split(/\s+/);
  const plc = pal.length > 1 && /^a\d/.test(pal[0]) && /^\d+$/.test(pal.at(-1)) ? D.plc.find((e) => plano(e.mod).replace('.', '') === pal[0].replace('.', '') && e.led === pal.at(-1)) : null;
  if (plc) R.push([200, 's', plc.c]);
  for (const e of D.plc) { // máquinas sin número de LED: «DI02 05» o el símbolo del programa
    if (e.led || !e.mod || D.comps[e.c]?.cl === undefined && e.c) continue;
    const punto = pal.length > 1 && limpia(e.mod).endsWith(limpia(pal.slice(0, -1).join(''))) && plano(e.pin) === pal.at(-1), sim = e.simbolo && limpia(e.simbolo) === junto;
    if (D.comps[e.c]) { if (punto || sim) R.push([200, 's', e.c]); } else if (e.d !== 'Reserva' && (punto || sim || T.length && T.every((alt) => alt.some((a) => plano(e.d).includes(a))))) R.push([punto || sim ? 200 : 11, 'e', D.plc.indexOf(e)]);
  }
  for (const o of D.ind) { let v = o.a === junto ? 120 : o.e === junto ? 115 + (o.c.fn || o.c.d ? 1 : 0) : /\d/.test(junto) && (o.a.startsWith(junto) || o.e.startsWith(junto)) ? 90 - o.a.length : 0;
    if (!v && T.length) { let p = 0; for (const alt of T) { const j = alt.findIndex((a) => new RegExp(`(^|[^a-z0-9])${a.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`).test(o.b)); const z = alt[0].length > 2 && o.z.includes(alt[0]); if (j < 0 && !z) { p = 0; break; } p += j === 0 ? 12 : j > 0 ? 8 : 9; } v = p && p + (o.c.fn ? 6 : 0) + (o.c.p.length ? 2 : 0) - ((o.c.cl ? esBorne(o.s) : /^[XW]/.test(o.s)) ? 8 : 0); }
    if (v > 0) R.push([v, 's', o.s]); }
  for (const n of new Set([...Object.keys(D.hilos), ...Object.keys(D.red)])) if (plano(n) === exacto || junto.length > 1 && (limpia(n) === junto || limpia(corto(n)) === junto)) R.push([/^\d{3,}/.test(n) ? 130 : 60, 'h', n]); else if (junto.length > 2 && (plano(n).startsWith(exacto) || plano(corto(n)).startsWith(exacto))) R.push([20, 'h', n]);
  D.hojas.forEach((h) => { if (h.k !== 'circuito') return; const t = plano(`${h.t} ${es(h.t)}`); if (limpia(h.n) === junto) R.push([100, 'p', h.n]); else if (T.length && T.every((alt) => alt.some((a) => t.includes(a)))) R.push([13, 'p', h.n]); });
  const visto = new Set();
  return R.sort((a, b) => b[0] - a[0] || nat(`${a[2]}`, `${b[2]}`)).filter(([, k, x]) => !visto.has(k + x) && visto.add(k + x));
}
function resultados() {
  const t = q.value.trim(); document.body.classList.toggle('escribe', !!t && document.activeElement === q); if (!t) return pintaRuta(false);
  const R = busca(t), pal = plano(t), marca = (x) => { const i = plano(x).indexOf(pal); return i < 0 || plano(x).length !== x.length ? x : `${x.slice(0, i)}<mark>${x.slice(i, i + pal.length)}</mark>${x.slice(i + pal.length)}`; };
  pinta(R.length ? `<h2 style="margin-top:0">${R.length > 40 ? 'Más de 40 resultados' : `${R.length} ${R.length === 1 ? 'resultado' : 'resultados'}`} en ${MAQ[D.id][0]}</h2><div class="lista">${R.slice(0, 40).map(([, k, x]) => (k === 's' ? filaS(x, marca) : k === 'e' ? fila([D.plc[x].mod, 'led', llave(D.plc[x])], marca(esc(es(D.plc[x].d))), `${D.plc[x].io === 'S' ? 'Salida' : 'Entrada'} ${esc(llave(D.plc[x]))} de ${esc(D.plc[x].mod)}`, 'PLC') : k === 'h' ? fila(['hilo', x], `${D.sinCable ? 'Borne' : 'Cable'} ${esc(corto(x))}`, D.ioHilo?.[x] ? esc(es(D.ioHilo[x].d)) : D.sinCable ? `Regleta ${esc(x.split(':')[0])}` : '', D.sinCable ? 'Borne' : 'Cable') : fila(['hoja', x], esc(es(D.hojas[D.porHoja[x]].t)), 'Circuito', `Hoja ${esc(x)}`))).join('')}</div>` : `<h1>No aparece «${esc(t)}»</h1><p class="sub">Prueba con ${esc(MAQ[D.id][2].ej || 'la sigla de la etiqueta (KM44.4), el número del cable (4407)')} o una palabra: puerta, resistencia, motor.</p><button class="ir claro" data-ir="">Ver las fallas</button>`, false);
}
q.addEventListener('input', resultados); q.addEventListener('blur', () => setTimeout(() => document.body.classList.remove('escribe'), 120)); q.addEventListener('focus', () => q.value && resultados());
$('#buscar').addEventListener('submit', (e) => { e.preventDefault(); const b = panel.querySelector('[data-ir]'); if (q.value.trim() && b) b.click(); q.blur(); });

/* ───── Navegación ───── */
document.addEventListener('click', async (e) => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.ir !== undefined) { q.value = ''; document.body.classList.remove('escribe'); const h = d.ir ? destino(...d.ir.split('/').map(decodeURIComponent)) : `#${D.id}`; if (location.hash === h) pintaRuta(); else location.hash = h; }
  else if (d.lugar) { const on = b.getAttribute('aria-pressed') === 'true', n = on ? +d.n + 1 : +d.n; d.n = n; b.parentNode.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', x === b)); const s = partes()[1], P = posiciones(s, ...(d.lugar === 'circuito' ? ES_CIRC : [d.lugar])); verSigla(s, d.lugar, n); if (P.length > 1) b.querySelector('small').textContent = `${n % P.length + 1} de ${P.length}`; }
  else if (d.hilo) muestra(+d.h, { h: d.hilo });
  else if (d.copia) { try { await navigator.clipboard.writeText(d.copia); b.textContent = 'Copiado'; } catch { b.textContent = d.copia; } }
});
$('#maquina').innerHTML = Object.entries(MAQ).map(([k, v]) => `<option value="${k}">${v[0]}</option>`).join('');
$('#maquina').addEventListener('change', (e) => { q.value = ''; location.hash = `#${e.target.value}`; });
const partes = () => location.hash.slice(1).split('/').map((x) => { try { return decodeURIComponent(x); } catch { return x; } });
async function pintaRuta(foco = true) {
  const [m, a, b, c] = partes(), id = MAQ[m] ? m : 'ms235', mismo = ++pedidoN;
  const desde = new URLSearchParams(location.search).get('equipo');
  $('#maquina').value = id; $('#volver').href = `../../index.html?v=equipo&id=${MAQ[id][1].includes(desde) ? desde : MAQ[id][1][0]}`;
  try { const d = await carga(id); if (mismo !== pedidoN) return; if (D !== d) hojaAct = -1; D = d; } catch { panel.innerHTML = '<h1>No pude abrir el plano</h1><p class="sub">Revisa la conexión y vuelve a intentar.</p><button class="ir" onclick="location.reload()">Intentar otra vez</button>'; return; }
  if (q.value && (!a || a === 'hilo' || a === 'hoja' || a === 'hojas' || a === 'falla' || D.comps[a]) && foco !== false) q.value = '';
  const casa = !a; document.body.classList.toggle('home', casa); document.title = `${a && a !== 'hojas' ? `${a === 'hilo' ? `${D.sinCable ? 'Borne' : 'Cable'} ${b}` : a === 'hoja' ? `Hoja ${b}` : TIPOS[b]?.t || a} · ` : ''}${MAQ[id][0]} · Plano vivo`;
  if (casa) inicio(foco); else if (a === 'falla' && TIPOS[b]) falla(b); else if (a === 'hojas') hojas(); else if (a === 'hoja') hoja(b); else if (a === 'hilo') hilo(b);
  else if (D.comps[a]) { if (b === 'revisar') revisa(a, c); else { aparato(a); if (b === 'led') { const f = document.getElementById(`led${c}`); f?.classList.add('activa'); f?.scrollIntoView({ block: 'center' }); } } }
  else { q.value = a; resultados(); }
}
let pedidoN = 0;
addEventListener('hashchange', () => pintaRuta());
let ancho = 0; new ResizeObserver(() => { const c = caja(), w = c.width * 1e4 + c.height; if (D && c.height > 40 && w !== ancho && hojaAct >= 0) { ancho = w; const { i, ...op } = sel; muestra(i, op); } }).observe(lienzo);
window.__plano = { busca: (t) => busca(t), get D() { return D; }, tocado, clase, ruta, vecinos, hilosDe, posiciones };
pintaRuta(false);
