// Despiece navegable. Datos: datos/<máquina>.json, hechos con scripts/despiece-repuestos.py.
// hojas: [página, conjunto, hoja, ancho, alto, [[código, x0, y0, x1, y1, ...línea desde la pieza hasta el código]], [lo que ocupa el dibujo]]
const MAQ = {
  integra320: { n: 'Integra320', eq: ['integra320'], cat: '5-M4180017-001', mat: 'por confirmar en la placa' },
  stickpack: { n: 'Stick Pack', eq: ['eq-17334008'], cat: '5-S3240005-001', mat: 'S3240005 (confirmar en la placa)' },
};
const $ = (s) => document.querySelector(s), esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const panel = $('#panel'), lienzo = $('#lienzo'), capa = $('#capa'), img = $('#hoja'), svg = $('#marcas'), q = $('#q');
const quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;
const plano = (t) => String(t ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const limpia = (t) => plano(t).replace(/[^a-z0-9]/g, '');
const parecido = (t) => limpia(t).replace(/o/g, '0').replace(/[il]/g, '1'); // O y 0, I y 1 se confunden al leer
const frase = (t) => { const s = String(t || '').toLowerCase().replace(/\s*\.?\s*p\/?n:?\s*[a-z0-9]+\s*$/i, '').trim(); return s.charAt(0).toUpperCase() + s.slice(1).replace(/\b(integra|skf|ina|smc|fag|igus|watlow|contrinex|nb|pt100|or|rpp5|din)\b/gi, (x) => (x === 'integra' ? 'Integra' : x.toUpperCase())).replace(/\b(?=\w*\d)[a-z\d-]+\b/gi, (x) => x.toUpperCase()); };
const cuantas = (n, a, b) => `${n} ${n === 1 ? a : b}`;
let D, vistaDe = null, zona = null, vista = { k: 1, x: 0, y: 0 }, anim = 0, pendiente = null;
const datos = {};

/* ───── Datos ───── */
const carga = (id) => (datos[id] ??= fetch(`datos/${id}.json?v=1`).then((r) => { if (!r.ok) throw Error(r.status); return r.json(); }).then(prepara).catch((e) => { delete datos[id]; throw e; }));
function prepara(d) {
  d.de = {}; d.en = {}; d.punto = {}; // láminas de un conjunto · láminas donde sale un código · punto en la máquina
  d.hojas.forEach((h, i) => { (d.de[h[1]] ??= []).push(i); for (const p of h[5]) if (!(d.en[p[0]] ??= []).includes(i)) d.en[p[0]].push(i); });
  d.portada.puntos.sort((a, b) => a[0] - b[0]); // de izquierda a derecha, como se ve la máquina
  d.portada.puntos.forEach((p, i) => p[2].forEach((c) => { d.punto[c] = i; }));
  d.codigos = [...new Set([...Object.keys(d.en), ...Object.keys(d.de), ...Object.keys(d.punto)])];
  d.ind = d.codigos.map((c) => ({ c, a: limpia(c), p: parecido(c), i: (d.almacen[c] || []).map((x) => limpia(x[0])), t: plano([nombre(c, d), ...(d.almacen[c] || []).map((x) => x[1]), ...(d.pasos[c] || []).map((x) => x[1])].join(' ')) }));
  return d;
}
const nombre = (c, d = D) => d.grupos[c]?.[0] || (d.almacen[c] ? frase(d.almacen[c][0][1]) : '') || d.nombres[c]?.[0] || '';
const esConj = (c) => !!D.de[c] || c in D.punto;
const cuenta = (c) => new Set((D.de[c] || []).flatMap((i) => D.hojas[i][5].map((p) => p[0]))).size;
const mini = (c) => (D.de[c] ? `<img src="mini/${D.id}/${D.hojas[D.de[c][0]][0]}.webp" alt="" loading="lazy" width="140" height="96">` : '');
function camino(c) { // de la máquina al conjunto
  const r = [], ya = new Set([c]); let x = c;
  while (!(x in D.punto)) { const i = (D.en[x] || []).find((j) => !ya.has(D.hojas[j][1])); if (i === undefined) break; x = D.hojas[i][1]; ya.add(x); r.unshift(x); }
  return r;
}

/* ───── Dibujo con acercamiento ───── */
const caja = () => lienzo.getBoundingClientRect();
let An = 1, Al = 1;
function pone() { capa.style.setProperty('--k', vista.k); capa.style.transform = `translate(${vista.x}px,${vista.y}px) scale(${vista.k})`; svg.querySelectorAll('[data-r]').forEach((e) => e.setAttribute('r', e.dataset.r / vista.k)); }
function limita(v) {
  const c = caja(), m = 60; v.k = Math.min(9, Math.max(entera().k * .8, v.k));
  v.x = Math.min(c.width - m, Math.max(m - An * v.k, v.x)); v.y = Math.min(c.height - m, Math.max(m - Al * v.k, v.y)); return v;
}
function entera() { const c = caja(), b = innerWidth > 860 ? 30 : 10, z = zona || [0, 0, An, Al], k = Math.max(.05, Math.min((c.width - 2 * b) / z[2], (c.height - 2 * b - (vistaDe === 'maquina' ? 0 : 34)) / z[3], 3)); return { k, x: c.width / 2 - (z[0] + z[2] / 2) * k, y: (c.height + (vistaDe === 'maquina' ? 0 : 34)) / 2 - (z[1] + z[3] / 2) * k }; }
function hacia(v, ya) {
  cancelAnimationFrame(anim); if (ya || quieto) { vista = v; return pone(); }
  const a = { ...vista }, t0 = performance.now(), dur = 520;
  const paso = (t) => { const f = Math.min(1, (t - t0) / dur), e = 1 - (1 - f) ** 3; for (const i in v) vista[i] = a[i] + (v[i] - a[i]) * e; pone(); if (f < 1) anim = requestAnimationFrame(paso); };
  anim = requestAnimationFrame(paso);
}
const S = (t, a) => `<${t} ${Object.entries(a).map(([k, v]) => `${k}="${v}"`).join(' ')}/>`;
const rectS = (p, c, m = 0) => S('rect', { class: c, x: p[1] - m, y: p[2] - m, width: p[3] - p[1] + 2 * m, height: p[4] - p[2] + 2 * m, rx: 2 });
const puntos = (p) => { const r = [[p[1], p[2]], [p[3], p[4]]]; for (let k = 5; k < p.length; k += 2) r.push([p[k], p[k + 1]]); return r; };
const marco = (L, m) => { const x = Math.min(...L.map((a) => a[0])), y = Math.min(...L.map((a) => a[1])); return [x - m, y - m, Math.max(...L.map((a) => a[0])) - x + 2 * m, Math.max(...L.map((a) => a[1])) - y + 2 * m]; };
function pon(src, w, h, alt, clave) {
  An = w; Al = h; capa.style.width = `${w}px`; capa.style.height = `${h}px`; svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
  const nueva = vistaDe !== clave; vistaDe = clave;
  if (nueva) { capa.classList.add('carga'); img.src = src; img.alt = alt; const listo = () => vistaDe === clave && capa.classList.remove('carga'); img.decode().then(listo, listo); }
  return nueva;
}
/** La máquina completa con sus puntos; sel: punto elegido */
function maquina(sel = -1) {
  const P = D.portada, w = 1000, h = 1000 * P.alto / P.ancho, nueva = pon(`hojas/${D.id}/maquina.webp`, w, h, `Vista general de la ${MAQ[D.id].n}`, 'maquina'); zona = null; pendiente = () => maquina(sel);
  svg.innerHTML = P.puntos.map((p, i) => S('circle', { class: `disco ${i === sel ? 'on' : ''}`, cx: p[0] * w, cy: p[1] * h, r: 9, 'data-r': (i === sel ? 1.5 : 1) * (innerWidth > 860 ? 9 : 7) })).join('') + (sel >= 0 ? S('circle', { class: 'onda', cx: P.puntos[sel][0] * w, cy: P.puntos[sel][1] * h, r: 16, 'data-r': 16 }) : '');
  $('#letrero').innerHTML = ''; hacia(entera(), nueva);
}
/** Una lámina; c: código que se señala */
function lamina(i, c) {
  const h = D.hojas[i], L = h[5], nueva = pon(`hojas/${D.id}/${h[0]}.webp`, h[3], h[4], `Lámina ${h[1]}, página ${h[0]} del catálogo`, i); pendiente = () => lamina(i, c);
  zona = marco([...L.flatMap(puntos), h[6].slice(0, 2), h[6].slice(2)], 14); zona = [Math.max(0, zona[0]), Math.max(0, zona[1]), Math.min(h[3], zona[2]), Math.min(h[4], zona[3])];
  const M = L.filter((p) => p[0] === c); let g = L.map((p) => rectS(p, `toque ${esConj(p[0]) ? 'conj' : ''}`, 1)).join('');
  for (const p of M) {
    if (p.length > 5) { let d = ''; for (let k = 5; k < p.length; k += 2) d += `${d ? 'L' : 'M'}${p[k]} ${p[k + 1]}`; g += `<path class="guia" d="${d}"/>` + S('circle', { class: 'anillo', cx: p[5], cy: p[6], r: 14, 'data-r': 15 }) + S('circle', { class: 'onda', cx: p[5], cy: p[6], r: 14, 'data-r': 15 }) + S('circle', { class: 'punta', cx: p[5], cy: p[6], r: 4, 'data-r': 4 }); }
    g += rectS(p, 'foco', 2);
  }
  svg.innerHTML = g; const n = nombre(h[1]);
  $('#letrero').innerHTML = `<b>${esc(n || h[1])}</b> · pág. ${h[0]}`;
  if (M.length) { const r = marco(M.flatMap(puntos), 55), b = caja(), k = Math.min(Math.max(entera().k, Math.min(b.width / r[2], (b.height - 34) / r[3])), innerWidth > 860 ? 2.4 : 1.7); hacia(limita({ k, x: b.width / 2 - (r[0] + r[2] / 2) * k, y: (b.height + 34) / 2 - (r[1] + r[3] / 2) * k }), nueva); } else hacia(entera(), nueva);
}
function pagina(p, t) { // página del manual de Calibrado
  pendiente = () => pagina(p, t); const nueva = pon(`pasos/${D.id}/${p}.webp`, 595, 842, `${t}, página ${p} del manual de Calibrado`, `paso${p}`); zona = null; svg.innerHTML = ''; $('#letrero').innerHTML = `<b>Calibrado</b> · pág. ${p}`;
  const c = caja(), k = Math.max(entera().k, Math.min(c.width / 595, 1.4)); hacia(innerWidth > 860 ? entera() : { k, x: (c.width - 595 * k) / 2, y: 0 }, nueva);
}

/* ───── Toques, arrastre y pellizco ───── */
const dedos = new Map(); let arrastre = 0, previo = null;
const centro = () => { const L = [...dedos.values()], x = L.reduce((a, d) => a + d.x, 0) / L.length, y = L.reduce((a, d) => a + d.y, 0) / L.length; return { x, y, d: L.length > 1 ? Math.hypot(L[0].x - L[1].x, L[0].y - L[1].y) : 0 }; };
function acerca(f, x, y) { const k = Math.min(9, Math.max(entera().k * .8, vista.k * f)), r = k / vista.k; return limita({ k, x: x - (x - vista.x) * r, y: y - (y - vista.y) * r }); }
lienzo.addEventListener('pointerdown', (e) => { if (!D) return; cancelAnimationFrame(anim); lienzo.setPointerCapture(e.pointerId); if (!dedos.size) arrastre = 0; dedos.set(e.pointerId, { x: e.clientX, y: e.clientY }); previo = centro(); });
lienzo.addEventListener('pointermove', (e) => {
  if (!D) return; if (!dedos.has(e.pointerId)) { const t = tocado(e); lienzo.classList.toggle('toca', !!t); lienzo.title = t ? t.t : ''; return; }
  dedos.set(e.pointerId, { x: e.clientX, y: e.clientY }); const c = centro(), b = caja(); arrastre += Math.hypot(c.x - previo.x, c.y - previo.y) + Math.abs(c.d - previo.d);
  if (arrastre < 5) return; lienzo.classList.add('mueve');
  vista.x += c.x - previo.x; vista.y += c.y - previo.y; if (c.d && previo.d) vista = acerca(c.d / previo.d, c.x - b.left, c.y - b.top); limita(vista); previo = c; pone();
});
const suelta = (e) => { if (!dedos.delete(e.pointerId)) return; lienzo.classList.remove('mueve'); if (dedos.size) { previo = centro(); arrastre = 99; return; } if (e.type === 'pointerup' && arrastre < 7) { const t = tocado(e); if (t) ir(...t.a); } };
lienzo.addEventListener('pointerup', suelta); lienzo.addEventListener('pointercancel', suelta);
lienzo.addEventListener('wheel', (e) => { if (!D) return; e.preventDefault(); cancelAnimationFrame(anim); const b = caja(); vista = acerca(Math.exp(-e.deltaY * (e.deltaMode ? .05 : .0016)), e.clientX - b.left, e.clientY - b.top); pone(); }, { passive: false });
lienzo.addEventListener('keydown', (e) => { const m = { ArrowLeft: [60, 0], ArrowRight: [-60, 0], ArrowUp: [0, 60], ArrowDown: [0, -60] }[e.key], c = caja(); if (m) { e.preventDefault(); vista.x += m[0]; vista.y += m[1]; limita(vista); pone(); } else if (e.key === '+' || e.key === '-') hacia(acerca(e.key === '+' ? 1.5 : .66, c.width / 2, c.height / 2)); });
$('#zoom').addEventListener('click', (e) => { const z = +e.target.closest('button')?.dataset.z; if (!D || Number.isNaN(z)) return; const c = caja(); hacia(z ? acerca(z, c.width / 2, c.height / 2) : entera()); });
function tocado(e) {
  const b = caja(), x = (e.clientX - b.left - vista.x) / vista.k, y = (e.clientY - b.top - vista.y) / vista.k, m = (e.pointerType === 'mouse' ? 5 : 20) / vista.k; let mejor, d = m;
  if (vistaDe === 'maquina') { d += 12 / vista.k; D.portada.puntos.forEach((p, i) => { const r = Math.hypot(p[0] * An - x, p[1] * Al - y); if (r < d) { d = r; mejor = { a: p[2].length > 1 ? ['punto', i + 1] : ['c', p[2][0]], t: p[2].map((c) => nombre(c) || c).join(' · ') }; } }); return mejor; }
  const h = D.hojas[vistaDe]; if (!h) return;
  for (const p of h[5]) { // el código o la punta de su línea, sobre la pieza
    const r = Math.min(Math.hypot(Math.max(p[1] - x, x - p[3], 0), Math.max(p[2] - y, y - p[4], 0)), p.length > 5 ? Math.hypot(p[5] - x, p[6] - y) + 1 : 1e9);
    if (r < d) { d = r; mejor = { a: ['p', p[0], h[0]], t: [p[0], nombre(p[0])].filter(Boolean).join(' · ') }; }
  }
  return mejor;
}

/* ───── Pedido (se guarda en este celular o computador) ───── */
const llaveP = () => `repuestos-pedido-${D.id}`;
const pedido = () => { try { return JSON.parse(localStorage.getItem(llaveP())) || {}; } catch { return {}; } };
function guarda(p) { try { localStorage.setItem(llaveP(), JSON.stringify(p)); } catch { /* sin espacio o bloqueado */ } boton(); }
function boton() { const n = Object.keys(pedido()).length, b = $('#lista'); b.hidden = !n; b.textContent = `Lista · ${n}`; b.setAttribute('aria-label', `Ver la lista, ${cuantas(n, 'pieza', 'piezas')}`); }
const interno = (c) => D.almacen[c]?.[0]?.[0];
function textoPedido() {
  const m = MAQ[D.id];
  return [`Repuestos para ${m.n} (Marchesini Group)`, `Catálogo ${m.cat} · Matrícula: ${m.mat}`, '', ...Object.entries(pedido()).map(([c, n]) => { const i = D.en[c]?.[0], h = D.hojas[i ?? D.de[c]?.[0]]; return `${n} × ${c}${nombre(c) ? ` · ${nombre(c)}` : ''}${interno(c) ? ` · almacén ${interno(c)}` : ''}${h ? ` · lámina ${h[1]}, pág. ${h[0]}` : ''}`; })].join('\n');
}
const cantidad = (c, n) => `<div class="cuenta"><button data-mas="-1" data-c="${esc(c)}" aria-label="Quitar uno">−</button><output>${n}</output><button data-mas="1" data-c="${esc(c)}" aria-label="Agregar uno">+</button></div>`;
const zonaPedido = (c) => { const n = pedido()[c]; return n ? `<div class="orden"><span>En la lista</span>${cantidad(c, n)}</div>` : `<button class="ir" data-mas="1" data-c="${esc(c)}">Agregar a la lista</button>`; };

/* ───── Paneles ───── */
const destino = (...p) => `#${[D.id, ...p].map(encodeURIComponent).join('/')}`;
const ir = (...p) => { const h = destino(...p); if (location.hash === h) pintaRuta(); else location.hash = h; };
const a = (...p) => `data-ir="${esc(p.map(encodeURIComponent).join('/'))}"`;
function pinta(html, foco = true) { panel.innerHTML = html; panel.scrollTop = 0; if (foco) { const h = panel.querySelector('h1'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } } }
const migas = (c, hoja) => { const L = [...camino(c), ...(hoja ? [hoja] : [])]; return `<nav class="miga" aria-label="Dónde estás"><button ${a()}>Máquina</button>${L.filter((x, i) => L.indexOf(x) === i && x !== c).slice(-1).map((x) => `<button ${a('c', x)}>${esc(nombre(x) || x)}</button>`).join('')}</nav>`; };
const tarjeta = (c) => { const n = nombre(c), k = cuenta(c); return `<button class="grupo" ${a('c', c)}>${mini(c) || '<span class="sin">Sin dibujo</span>'}<span><b>${esc(n || c)}</b><small>${n ? `${esc(c)}<br>` : ''}${k ? cuantas(k, 'código', 'códigos') : 'solo mantenimiento'}</small></span></button>`; };
const filaP = (c, marca = esc) => { const n = nombre(c), k = D.de[c] ? cuenta(c) : 0; return `<button class="fila" ${a(k || c in D.punto ? 'c' : 'p', c)}>${mini(c)}<span><b class="cod">${marca(c)}</b><small>${[n && marca(n), interno(c) && `almacén ${marca(interno(c))}`, k && `conjunto de ${cuantas(k, 'código', 'códigos')}`].filter(Boolean).join(' · ') || cuantas(D.en[c]?.length || 0, 'lámina', 'láminas')}</small></span></button>`; };

function inicio(foco) {
  maquina(); const P = D.portada.puntos, con = Object.keys(D.almacen).length, G = P.flatMap((p) => p[2]), sueltos = Object.keys(D.de).filter((c) => !(c in D.punto) && !D.en[c]);
  const sin = G.filter((c) => !nombre(c));
  pinta(`<h1>¿Qué pieza buscas?</h1><p class="sub">Toca un punto de la máquina, o escribe el código que trae la pieza.</p>
  ${con ? `<button class="fila" ${a('almacen')}><span><b>Piezas con código de almacén</b><small>${con} ya se pueden pedir con el código interno</small></span></button>` : ''}
  <h2>Partes de la máquina</h2><div class="grupos">${G.filter(nombre1).map(tarjeta).join('')}</div>
  ${sin.length ? `<h2>Otros grupos</h2><p class="sub">Los manuales solo dan su código. Guíate por el dibujo.</p><div class="grupos">${[...sin, ...sueltos].map(tarjeta).join('')}</div>` : ''}
  <p class="nota">Dibujos del catálogo ${esc(MAQ[D.id].cat)}. <a href="../../${esc(D.pdf)}" target="_blank" rel="noopener">Abrir el PDF</a></p>`, foco);
}
const nombre1 = (c) => !!nombre(c);
function punto(i) { maquina(i); pinta(`<nav class="miga"><button ${a()}>Máquina</button></nav><h1>${cuantas(D.portada.puntos[i][2].length, 'grupo', 'grupos')} en este punto</h1><p class="sub">Toca el que se parezca a lo que buscas.</p><div class="grupos">${D.portada.puntos[i][2].map(tarjeta).join('')}</div>`); }

function conjunto(c, pag) {
  const H = D.de[c] || [], n = nombre(c), pasos = D.pasos[c] || [];
  const mant = pasos.length ? `<h2>Cómo se revisa</h2><div class="lista">${pasos.map(([p, t]) => `<button class="fila" ${a('paso', c, p)}><span><b>${esc(t)}</b><small>Manual de Calibrado, pág. ${p}</small></span></button>`).join('')}</div>` : '';
  if (!H.length) { maquina(D.punto[c] ?? -1); return pinta(`${migas(c)}<h1>${esc(n || c)}</h1>${n ? `<p class="sub cod">${esc(c)}</p>` : ''}<p>El catálogo marca este grupo en la máquina, pero no trae su dibujo.</p>${zonaPedido(c)}${mant}`); }
  let k = H.findIndex((i) => D.hojas[i][0] === +pag); if (k < 0) k = 0; const i = H[k], h = D.hojas[i]; lamina(i);
  const L = [...new Set([...h[5]].sort((p, r) => p[2] - r[2]).map((p) => p[0]))], sub = L.filter(esConj), pz = L.filter((x) => !esConj(x)), v = D.grupos[c]?.[1];
  pinta(`${migas(c)}<h1>${esc(n || c)}</h1><p class="sub">${n ? `<span class="cod">${esc(c)}</span> · ` : ''}Toca una pieza o su código en el dibujo.</p>
  ${H.length > 1 ? `<div class="pag"><button ${a('c', c, D.hojas[H[k - 1]]?.[0])} ${k ? '' : 'disabled'}>‹ Anterior</button><button ${a('c', c, D.hojas[H[k + 1]]?.[0])} ${k < H.length - 1 ? '' : 'disabled'}>Siguiente ›</button></div><p class="sub" style="margin-top:8px">Lámina ${k + 1} de ${H.length}</p>` : ''}
  ${sub.length ? `<h2>Se abren en más piezas</h2><div class="grupos">${sub.map(tarjeta).join('')}</div>` : ''}
  ${pz.length ? `<h2>${cuantas(pz.length, 'pieza', 'piezas')}</h2><div class="piezas">${[...pz].sort((x, y) => nombre1(y) - nombre1(x)).map((x) => `<button class="${nombre(x) ? 'con' : 'cod'}" ${a('p', x, h[0])}>${nombre(x) ? `${esc(nombre(x))}<small class="cod">${esc(x)}${interno(x) ? ` · almacén ${esc(interno(x))}` : ''}</small>` : esc(x)}</button>`).join('')}</div>` : ''}
  ${mant}${v ? `<p class="nota">El manual de Calibrado llama a este grupo ${esc(v)}. De ahí salen el nombre y los pasos.</p>` : ''}
  <h2>Pedir el conjunto completo</h2>${zonaPedido(c)}<p class="nota">Página ${h[0]} del catálogo.</p>`);
}

function pieza(c, pag) {
  const E = D.en[c] || []; if (!E.length) return conjunto(c);
  let i = E.find((j) => D.hojas[j][0] === +pag); if (i === undefined) i = E[0]; const h = D.hojas[i]; lamina(i, c);
  const n = nombre(c), al = D.almacen[c] || [], veces = h[5].filter((p) => p[0] === c), ms = D.nombres[c], sinL = veces.some((p) => p.length < 6), ot = Object.entries(D.otras[c] || {});
  const otra = ([m, P]) => { const pdf = { MS235: 'ms235/MS235-5-Piezas-de-Recambio-S4220003-ITA-SPA.pdf', ML642: 'ml642/ML642-piezas-de-recambio-M6210005.pdf' }[m]; return pdf ? `<a href="../${pdf}#page=${P[0]}" target="_blank" rel="noopener">${m}, pág. ${P.slice(0, 3).join(', ')}</a>` : `<a href="#${m}/p/${encodeURIComponent(c)}">${MAQ[m].n}</a>`; };
  pinta(`${migas(c, h[1])}<h1 class="sigla cod">${esc(c)}</h1><p class="sub">${n ? esc(n) : 'El catálogo solo trae el código, sin nombre.'}</p>
  ${al.map((x) => `<div class="caja">Código de almacén <b class="cod">${esc(x[0])}</b><small>${esc(x[1])}</small></div>`).join('')}
  ${esConj(c) ? `<button class="ir" ${a('c', c)}>Abrir sus ${cuantas(cuenta(c), 'código', 'códigos')}</button><div style="height:2px"></div>${zonaPedido(c).replace('class="ir"', 'class="ir claro"')}` : zonaPedido(c)}
  <button class="ir claro" data-copia="${esc(c)}">Copiar el código</button>
  <p class="nota">${sinL ? 'El dibujo no deja ver a qué pieza apunta este código: sigue la línea fina con la vista. ' : ''}${veces.length > 1 ? `Sale ${veces.length} veces en esta lámina. ` : ''}El catálogo no dice la cantidad: cuéntala en el dibujo o en la máquina.</p>
  ${E.length > 1 ? `<h2>También va en</h2><div class="lista">${E.filter((j) => j !== i).slice(0, 30).map((j) => { const o = D.hojas[j]; return `<button class="fila" ${a('p', c, o[0])}><img src="mini/${D.id}/${D.hojas[D.de[o[1]][0]][0]}.webp" alt="" loading="lazy"><span><b>${esc(nombre(o[1]) || o[1])}</b><small>${nombre(o[1]) ? `${esc(o[1])} · ` : ''}pág. ${o[0]}</small></span></button>`; }).join('')}</div>` : ''}
  ${ot.length ? `<h2>El mismo código en otras máquinas</h2><p>${ot.map(otra).join('<br>')}</p>` : ''}
  ${ms ? `<p class="nota">Nombre tomado de la lista de recambios de la MS235, pág. ${ms[1]}.</p>` : ''}`);
}
function paso(c, p) {
  const L = D.pasos[c] || [], k = L.findIndex((x) => x[0] === +p); if (k < 0) return conjunto(c); pagina(L[k][0], L[k][1]);
  pinta(`<nav class="miga"><button ${a('c', c)}>‹ ${esc(nombre(c) || c)}</button></nav><h1>${esc(L[k][1])}</h1><p class="sub">Manual de Calibrado, página ${L[k][0]}. Pellizca el dibujo para leerlo.</p><div class="pag"><button ${a('paso', c, L[k - 1]?.[0])} ${k ? '' : 'disabled'}>‹ Anterior</button><button ${a('paso', c, L[k + 1]?.[0])} ${k < L.length - 1 ? '' : 'disabled'}>Siguiente ›</button></div><p class="nota">Antes de meter la mano: máquina parada, con bloqueo y sin aire.</p>`);
}
function almacen() { maquina(); const L = Object.keys(D.almacen).sort((x, y) => nombre(x).localeCompare(nombre(y), 'es')); pinta(`<nav class="miga"><button ${a()}>Máquina</button></nav><h1>Con código de almacén</h1><p class="sub">Su descripción en almacén trae el código de Marchesini.</p><div class="lista">${L.map((c) => `<button class="fila" ${a('p', c)}><span><b>${esc(nombre(c))}</b><small class="cod">${esc(interno(c))} · ${esc(c)}</small></span></button>`).join('')}</div>`); }
function lista() {
  const P = Object.entries(pedido()), con = P.filter(([c]) => interno(c)); if (vistaDe === null) maquina();
  if (!P.length) return pinta(`<nav class="miga"><button ${a()}>Máquina</button></nav><h1>La lista está vacía</h1><p class="sub">Busca una pieza y toca «Agregar a la lista».</p>`);
  pinta(`<nav class="miga"><button ${a()}>Máquina</button></nav><h1>Lista de repuestos</h1><p class="sub">${esc(MAQ[D.id].n)} · se guarda en este equipo</p>
  <div class="lista">${P.map(([c, n]) => `<div class="item"><button ${a(D.en[c] ? 'p' : 'c', c)}><b class="cod">${esc(c)}</b><small>${esc([nombre(c), interno(c) ? `almacén ${interno(c)}` : 'sin código de almacén'].filter(Boolean).join(' · '))}</small></button>${cantidad(c, n)}</div>`).join('')}</div>
  <button class="ir" data-comparte="1">${navigator.share ? 'Enviar la lista' : 'Copiar la lista'}</button>
  ${con.length ? `<a class="ir claro" style="text-decoration:none" href="../../index.html?v=almacen&id=${MAQ[D.id].eq[0]}&pedir=${con.map(([c, n]) => `${interno(c)}x${n}`).join(',')}">Pasar ${con.length === P.length ? 'a la solicitud' : `${con.length} de ${P.length} a la solicitud`}</a>` : ''}
  <p class="nota">${con.length < P.length ? 'Las piezas sin código de almacén van solo en el texto, con su lámina y página. ' : ''}La matrícula está ${D.id === 'stickpack' ? 'por confirmar' : 'pendiente'}: mírala en la placa antes de pedir al fabricante.</p><button class="atras" data-vacia="1">Vaciar la lista</button>`);
}

/* ───── Búsqueda ───── */
const IGUAL = [['rodamiento', 'cojinete', 'balinera'], ['resorte', 'muelle'], ['empaque', 'junta', 'sello', 'reten', 'oring', 'or '], ['sensor', 'detector', 'sonda', 'interruptor'], ['banda', 'correa'], ['buje', 'casquillo', 'manguito'], ['sellado', 'soldadura'], ['formado', 'formacion'], ['piston', 'cilindro'], ['pin', 'pasador'], ['camara', 'vision', 'telecamara'], ['cuchilla', 'corte', 'lamina'], ['cepillo', 'escobilla']];
function busca(t) {
  const j = limpia(t), pr = parecido(t), W = plano(t).split(/[^a-z0-9]+/).filter((w) => w.length > 1 && !/^(de|la|el|los|las|del|para|un|una)$/.test(w)).map((w) => (w.length > 4 ? w.replace(/(es|s)$/, '') : w)), R = [];
  const T = W.map((w) => [w, ...IGUAL.filter((g) => g.some((x) => x.startsWith(w))).flat()]);
  for (const o of D.ind) {
    let v = o.a === j || o.i.includes(j) ? 200 : o.p === pr ? 180 : j.length > 2 && o.a.startsWith(j) ? 120 : j.length > 2 && /\d/.test(j) && (o.a.includes(j) || o.p.includes(pr) || o.i.some((x) => x.includes(j))) ? 90 : 0;
    if (!v && T.length && T.every((L) => L.some((w) => o.t.includes(w)))) v = 60 + (o.t.startsWith(W[0]) ? 5 : 0) + (D.grupos[o.c] ? 4 : 0);
    if (v) R.push([v, o.c]);
  }
  return R.sort((x, y) => y[0] - x[0] || x[1].localeCompare(y[1], 'es', { numeric: true })).map((x) => x[1]);
}
function resultados() {
  const t = q.value.trim(); document.body.classList.toggle('escribe', !!t && document.activeElement === q); if (!t) return pintaRuta(false);
  const R = busca(t), pal = plano(t), marca = (x) => { const s = String(x), i = plano(s).indexOf(pal); return i < 0 || plano(s).length !== s.length ? esc(s) : `${esc(s.slice(0, i))}<mark>${esc(s.slice(i, i + pal.length))}</mark>${esc(s.slice(i + pal.length))}`; };
  const otra = Object.keys(MAQ).find((m) => m !== D.id);
  pinta(R.length ? `<h2 style="margin-top:0">${R.length > 40 ? `${R.length} resultados, van los primeros 40` : cuantas(R.length, 'resultado', 'resultados')} en ${MAQ[D.id].n}</h2><div class="lista">${R.slice(0, 40).map((c) => filaP(c, marca)).join('')}</div>` : `<h1>No aparece «${esc(t)}»</h1><p class="sub">${/\d/.test(t) ? 'Prueba con una parte del código.' : 'Casi ninguna pieza del catálogo trae nombre. Búscala por el dibujo: toca su parte en la máquina.'}</p><button class="ir claro" data-ir="">Ver la máquina</button><button class="ir claro" data-otra="${otra}">Buscar en ${MAQ[otra].n}</button>`, false);
}
q.addEventListener('input', resultados); q.addEventListener('blur', () => setTimeout(() => document.body.classList.remove('escribe'), 120)); q.addEventListener('focus', () => q.value && resultados());
$('#buscar').addEventListener('submit', (e) => { e.preventDefault(); const b = panel.querySelector('.lista [data-ir]'); if (q.value.trim() && b) b.click(); q.blur(); });

/* ───── Navegación ───── */
document.addEventListener('click', async (e) => {
  const b = e.target.closest('button'); if (!b || !D) return; const d = b.dataset;
  if (d.ir !== undefined) { q.value = ''; document.body.classList.remove('escribe'); ir(...(d.ir ? d.ir.split('/').map(decodeURIComponent) : [])); }
  else if (b.id === 'lista') { q.value = ''; ir('lista'); }
  else if (d.mas) { const p = pedido(), n = Math.min(999, (p[d.c] || 0) + +d.mas); if (n > 0) p[d.c] = n; else delete p[d.c]; guarda(p); if (partes()[1] === 'lista') { const y = panel.scrollTop; lista(); panel.scrollTop = y; } else { const z = b.closest('.orden') || b; const t = document.createElement('div'); t.innerHTML = zonaPedido(d.c); z.replaceWith(t.firstElementChild); } }
  else if (d.copia) { try { await navigator.clipboard.writeText(d.copia); b.textContent = 'Copiado'; } catch { b.textContent = d.copia; } }
  else if (d.comparte) { const t = textoPedido(); if (navigator.share) { try { await navigator.share({ text: t }); return; } catch (x) { if (x.name === 'AbortError') return; } } try { await navigator.clipboard.writeText(t); b.textContent = 'Lista copiada'; } catch { const r = document.createElement('textarea'); r.value = t; r.readOnly = true; r.rows = 8; r.style.cssText = 'width:100%;margin-top:12px;font:inherit;font-size:15px;border-radius:12px;padding:12px;border:0'; b.replaceWith(r); r.select(); } }
  else if (d.vacia) { if (d.vacia === '1') { b.dataset.vacia = '2'; b.textContent = 'Toca otra vez para borrarla'; } else { guarda({}); lista(); } }
  else if (d.otra) { const t = q.value; D = await carga(d.otra); pasa = t; location.hash = `#${d.otra}`; }
});
let pasa = new URLSearchParams(location.search).get('q') || '';
$('#maquina').innerHTML = Object.entries(MAQ).map(([k, v]) => `<option value="${k}">${v.n}</option>`).join('');
$('#maquina').addEventListener('change', (e) => { q.value = ''; location.hash = `#${e.target.value}`; });
const partes = () => location.hash.slice(1).split('/').map((x) => { try { return decodeURIComponent(x); } catch { return x; } });
let turno = 0;
async function pintaRuta(foco = true) {
  const [m, t, b, c] = partes(), id = MAQ[m] ? m : 'integra320', yo = ++turno, desde = new URLSearchParams(location.search).get('equipo');
  $('#maquina').value = id; $('#volver').href = `../../index.html?v=equipo&id=${MAQ[id].eq.includes(desde) ? desde : MAQ[id].eq[0]}`;
  try { const d = await carga(id); if (yo !== turno) return; if (D !== d || img.src.indexOf(`/${id}/`) < 0) vistaDe = null; D = d; } catch { panel.innerHTML = '<h1>No pude abrir el catálogo</h1><p class="sub">Revisa la conexión y vuelve a intentar.</p><button class="ir" onclick="location.reload()">Intentar otra vez</button>'; return; }
  if (foco !== false) q.value = '';
  const existe = D.en[b] || D.de[b] || b in D.punto, k = (t === 'c' || t === 'p' || t === 'paso') && !existe ? 'busca' : t;
  document.body.classList.toggle('casa', ['punto', 'almacen'].includes(k) || !k || k === 'busca' || k === 'c' && !D.de[b]); document.body.classList.toggle('mapa', k === 'paso' || (k === 'c' && !!D.de[b]) || k === 'p'); document.body.classList.toggle('lista', k === 'lista');
  document.title = `${existe ? `${nombre(b) || b} · ` : ''}${MAQ[id].n} · Despiece`; boton();
  if (k === 'punto' && D.portada.puntos[b - 1]) punto(b - 1); else if (k === 'c') conjunto(b, c); else if (k === 'p') pieza(b, c); else if (k === 'paso') paso(b, c); else if (k === 'almacen') almacen(); else if (k === 'lista') lista();
  else { inicio(foco); if (k === 'busca') { q.value = b || ''; resultados(); } else if (pasa) { q.value = pasa; pasa = ''; resultados(); } }
}
addEventListener('hashchange', () => pintaRuta());
let medida = ''; new ResizeObserver(() => { const c = caja(), w = `${Math.round(c.width)}x${Math.round(c.height)}`; if (D && c.height > 40 && w !== medida && pendiente) { medida = w; pendiente(); hacia(vista, true); pendiente(); } }).observe(lienzo);
window.__despiece = { get D() { return D; }, busca, tocado, get vista() { return vista; } };
pintaRuta(false);
