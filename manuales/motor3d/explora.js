// «¿Qué te está molestando?»: buscador y ficha de cada parte, iguales en todas las guías 3D.
// Los datos salen de assets/data/partes/<equipo>.json (npm run sync) y del almacén que la app ya tenga guardado en este equipo.
const RAIZ = new URL('../../', import.meta.url).href;
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const MES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'], dia = (f) => { const [a, m, d] = String(f).slice(0, 10).split('-').map(Number); return m ? `${d} ${MES[m - 1]} ${a}` : ''; };
const EJEMPLO = { blister3: 'suena duro el sellado', integra320: 'la ventosa no agarra', gkf2600: 'no cae el polvo', ms235: 'la mordaza no sella' };
const LUPA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10.500 17a6.500 6.500 0 1 0 0-13 6.500 6.500 0 0 0 0 13zM15.500 15.500 20 20"/></svg>';
{ const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = new URL('explora.css?v=1', import.meta.url).href; document.head.append(l); }

const logica = new Promise((ok, mal) => { const s = document.createElement('script'); s.src = `${RAIZ}assets/js/partes-equipo.js?v=1`; s.onload = () => ok(window.PARTES_EQUIPO); s.onerror = mal; document.head.append(s); });
// Existencias al día: la app las guarda en este navegador cuando alguien entra a Almacén.
const almacen = () => new Promise((ok) => { try { const r = indexedDB.open('fc-inventario-cache', 1); r.onupgradeneeded = () => { if (!r.result.objectStoreNames.contains('kv')) r.result.createObjectStore('kv'); }; r.onerror = () => ok(null); r.onsuccess = () => { try { const q = r.result.transaction('kv', 'readonly').objectStore('kv').get('equipos-inventario-v1'); q.onsuccess = () => { const v = q.result; r.result.close(); ok(v?.porCodigo ? v : null); }; q.onerror = () => ok(null); } catch { ok(null); } }; } catch { ok(null); } });

// Un toque abre la parte; con doble toque solo se acerca la cámara.
export const unToque = (fn) => { let t = 0; return (x) => { if (t) { clearTimeout(t); t = 0; return; } t = setTimeout(() => { t = 0; fn(x); }, 320); }; };

/* ver(id): lleva el 3D a esa parte · modo(id, m): normal, tras, sola u oculta · modos(id): si se puede aislar · extra(id): botones propios de la guía */
export function crearExplora({ equipo, panel, ver, modo, modos = () => true, extra = () => '', aviso = () => {}, ruta = 'parte/' }) {
  let X = null, P = null, vivo = null, abierta = ''; const ir = (h) => { location.hash = h; };
  const listo = Promise.all([logica, fetch(`${RAIZ}assets/data/partes/${equipo}.json`).then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); }), almacen()]).then(([p, x, v]) => { P = p; X = x; vivo = v; return x; });
  listo.catch((e) => console.warn('Sin datos por parte', e));
  const boton = (p, n) => `<button data-xir="${ruta}${p.id}"><b>${esc(p.n)}</b><span>${n ? `${n} ${n === 1 ? 'reporte' : 'reportes'}` : 'Sin reportes'}</span></button>`;

  const casa = ({ guias = '', pie = '', abre = false } = {}) => `<form class="xbusca" role="search"><label for="xq">¿Qué te está molestando?</label><div>${LUPA}<input id="xq" type="search" autocomplete="off" enterkeyhint="go" placeholder="Por ejemplo: ${EJEMPLO[equipo] || 'no sella'}" aria-controls="xres"></div></form>
<div id="xres" class="xres" aria-live="polite"></div>
<details class="xmenu"${abre ? ' open' : ''}><summary>Guías paso a paso</summary><div>${guias}</div></details>
<details class="xmenu" data-partes><summary>Todas las partes</summary><div class="xlista"></div></details>${pie ? `<p class="pie">${pie}</p>` : ''}`;
  // Sin texto muestra lo que más se reporta; con texto, las partes que coinciden.
  function resultados(q = '') {
    const c = panel.querySelector('#xres'); if (!c || !X) return []; const por = Object.fromEntries(X.partes.map((p) => [p.id, p]));
    const H = q.trim() ? P.buscar(equipo, q).slice(0, 4).map((h) => por[h.parte.id]) : [], L = H.length ? H : [...X.partes].sort((a, b) => b.veces - a.veces).slice(0, 3);
    c.innerHTML = `${H.length ? '' : `<p class="xnota">${q.trim() ? '¿En qué parte? Tócala en la máquina o escribe su nombre. Estas son las que más se reportan.' : 'Lo que más se reporta'}</p>`}<div class="xlista">${L.map((p) => boton(p, p.veces)).join('')}</div>`; return H;
  }
  const prende = () => listo.then(() => { const l = panel.querySelector('[data-partes] .xlista'); if (l) l.innerHTML = X.partes.map((p) => boton(p, p.veces)).join(''); resultados(panel.querySelector('#xq')?.value); }).catch(() => { const c = panel.querySelector('#xres'); if (c) c.innerHTML = '<p class="xnota">No pude abrir el historial. Revisa la conexión. Las guías sí funcionan.</p>'; });

  const hay = (r) => { const v = vivo?.porCodigo?.[r.cod]; return v && v.exist != null ? { n: Number(v.exist), ub: v.ub || r.ub } : { n: r.e, ub: r.ub }; };
  const pieza = (r) => { const h = hay(r); return `<li><button data-xcod="${esc(r.cod)}" title="Copiar el código"><b>${esc(r.d)}</b><span>${esc(r.cod)}${h.n > 0 && h.ub ? ` · ${esc(h.ub)}` : ''}</span></button><em class="${h.n > 0 ? 'si' : 'no'}">${h.n > 0 ? `Hay ${h.n}` : 'No hay'}</em></li>`; };
  function pinta(id) {
    const p = X.partes.find((q) => q.id === id), L = [...p.rep].sort((a, b) => b.propia - a.propia || (hay(b).n > 0) - (hay(a).n > 0)), suyas = L.filter((r) => r.propia), otras = L.filter((r) => !r.propia), max = Math.max(1, ...p.hace.map((h) => h[1])), fecha = vivo?.estado?.actualizado;
    const lista = (A) => `<ul class="xrep">${A.map(pieza).join('')}</ul>`;
    return `${p.fuera3d ? `<p class="xnota">${esc(p.fuera3d)}</p>` : ''}<p class="xdice">${esc(p.consejo)}</p>
${modos(id) ? `<div class="xmodos" role="group" aria-label="Cómo ver esta parte">${[['normal', 'Normal'], ['tras', 'A través'], ['sola', 'Sola'], ['oculta', 'Quitar']].map(([m, t]) => `<button data-xmodo="${m}" aria-pressed="${m === 'normal'}">${t}</button>`).join('')}</div>` : ''}
<h3>Repuesto</h3>${suyas.length ? lista(suyas.slice(0, 4)) : '<p class="xnota">El plan de la máquina no tiene repuestos anotados para esta parte.</p>'}${suyas.length > 4 || otras.length ? `<details class="xmas"><summary>Ver ${suyas.length - Math.min(4, suyas.length) + otras.length} más</summary>${suyas.length > 4 ? lista(suyas.slice(4)) : ''}${otras.length ? `<p class="xnota">Estas no dicen de qué estación son. Confirma antes de pedir.</p>${lista(otras)}` : ''}</details>` : ''}
${L.length ? `<p class="xnota">${fecha ? `Almacén visto el ${dia(fecha)}.` : `Almacén con corte ${dia(X.corte)}. Confirma antes de ir.`}</p>` : ''}
${p.hace.length ? `<h3>Lo que se ha hecho</h3><ul class="xhace">${p.hace.slice(0, 5).map(([t, n]) => `<li><span>${esc(t)}</span><i style="--n:${n / max}"></i><b>${n}</b></li>`).join('')}</ul><p class="xnota">${p.veces} ${p.veces === 1 ? 'reporte' : 'reportes'} entre ${dia(X.desde)} y ${dia(X.hasta)}. En uno se pueden hacer varias cosas.</p>` : ''}
${p.cosas.length ? `<p class="xcosas"><b>Lo más cambiado:</b> ${p.cosas.map(([t, n]) => `${esc(t)} (${n})`).join(', ')}.</p>` : ''}
${p.pend.length ? `<h3>Quedó pendiente</h3><dl class="xult">${p.pend.map((u) => `<dt>${dia(u.f)}</dt><dd>${esc(u.t)}</dd>`).join('')}</dl><p class="xnota">Así quedó en el reporte. Mira si ya se hizo.</p>` : ''}
${p.ult.length ? `<details class="xmas"><summary>Lo último que pasó</summary><dl class="xult">${p.ult.map((u) => `<dt>${dia(u.f)}</dt><dd>${esc(u.t)}</dd>`).join('')}</dl></details>` : ''}`;
  }
  function ficha(id) {
    const def = (P?.EQUIPOS || window.PARTES_EQUIPO?.EQUIPOS)?.[equipo]?.partes.find((p) => p.id === id), ya = X?.partes.find((p) => p.id === id); abierta = id;
    const arma = () => { const p = X.partes.find((q) => q.id === id); panel.innerHTML = `<div class="entra xficha"><h2 tabindex="-1">${esc(p.n)}</h2><div class="xcuerpo">${pinta(id)}</div>${p.guias.length || extra(id) ? `<h3>Cómo se hace</h3><div class="xguias">${p.guias.map(([t, h]) => `<button data-xir="${h}">${esc(t)}</button>`).join('')}${extra(id)}</div>` : ''}<button class="xcopia" data-xcopia>Copiar para el reporte</button></div>`; panel.scrollTop = 0; };
    if (ya) arma(); else { panel.innerHTML = `<div class="entra xficha"><h2 tabindex="-1">${esc(def?.n || 'Buscando')}</h2><p class="xnota">Buscando lo que ha pasado</p></div>`; listo.then(() => { if (abierta === id) { arma(); ver(id); } }).catch(() => { if (abierta === id) panel.querySelector('.xnota').textContent = 'No pude abrir el historial. Revisa la conexión y vuelve a entrar.'; }); }
    ver(id);
  }
  const copia = (t, ok) => (navigator.clipboard?.writeText(t) || Promise.reject()).then(() => aviso(ok)).catch(() => aviso('No se pudo copiar'));
  panel.addEventListener('input', (e) => { if (e.target.id === 'xq') resultados(e.target.value); });
  panel.addEventListener('submit', (e) => { e.preventDefault(); const L = resultados(panel.querySelector('#xq').value); if (L[0]) { document.activeElement?.blur(); ir(ruta + L[0].id); } });
  document.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.xir !== undefined) ir(d.xir); else if (d.xcod) copia(d.xcod, `Código ${d.xcod} copiado`);
    else if (d.xmodo) { modo(abierta, d.xmodo); for (const o of b.parentNode.children) o.setAttribute('aria-pressed', o === b); }
    else if (d.xcopia !== undefined) { const p = X.partes.find((q) => q.id === abierta); copia(`${X.n}: se atiende llamado por ${p.n.toLowerCase()}. Se encontró: ___. Se hizo: ___. Repuesto usado: ___. Queda: ___. T: ___ min`, 'Copiado. Pégalo en el reporte'); }
  });
  return { casa, prende, ficha, listo, existe: async (id) => { await listo; return X.partes.some((p) => p.id === id); }, nombre: (id) => X?.partes.find((p) => p.id === id)?.n || '', cierra() { abierta = ''; } };
}
