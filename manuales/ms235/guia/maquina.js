// Schmucker MS235 en 3D. Las piezas salen de scripts/gemelo-ms235/modelo.mjs (escena.json); aquí se les pone material, luz y movimiento.
// El modelo usa unidades de 4 mm, con x a la derecha de la planta, y hacia el operador y z arriba. Aquí: centímetros, con la cinta a la derecha.
import { T, M, PI, suave, limpia, mergeGeometries, toCreasedNormals, caja, letrero, crearEscena } from '../../motor3d/motor.js?v=2';
import { crearLibre, acercar } from '../../motor3d/libre.js?v=1';

const K = .4, W = (p) => new T.Vector3(-p[0] * K, p[2] * K, p[1] * K), base = (u, v, a, o) => { const s = (q) => new T.Vector3(-q[0], q[2], q[1]); return new T.Matrix4().makeBasis(s(u), s(v), s(a)).setPosition(W(o)); };
const voltea = (g) => { const p = g.attributes.position; for (let i = 0; i < p.count; i += 3) for (const k of ['X', 'Y', 'Z']) { const a = p['get' + k](i + 1); p['set' + k](i + 1, p['get' + k](i + 2)); p['set' + k](i + 2, a); } return g; };

/* ───── Formas de la escena ───── */
function prisma(s, fino) {
  const f = new T.Shape(s.p.map((q) => new T.Vector2(q[0] * K, q[1] * K))), xs = s.p.map((q) => q[0]), ys = s.p.map((q) => q[1]), L = (s.s[1] - s.s[0]) * K, d = Math.min(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) * K;
  const b = fino ? 0 : Math.min(.14, Math.abs(L) * .16, d * .14), conB = b > .03;
  let g = new T.ExtrudeGeometry(f, conB ? { depth: L - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: 1, curveSegments: 1 } : { depth: L, bevelEnabled: false, curveSegments: 1 });
  g = limpia(g).translate(0, 0, s.s[0] * K + (conB ? b : 0)); const m = base(s.u, s.v, s.a, s.o), neg = m.determinant() < 0; g.applyMatrix4(m); if (neg) voltea(g);
  if (s.p.length > 8) { g.deleteAttribute('normal'); return toCreasedNormals(g, .55); } g.computeVertexNormals(); return g;
}
function tornea(s) {
  const P = [...s.p]; if (P[0][0] !== P.at(-1)[0] || P[0][1] !== P.at(-1)[1]) P.push(P[0]);
  const r = Math.max(...P.map((q) => q[1])), n = Math.max(12, Math.min(48, Math.round(10 + r * 1.3)));
  const L = []; for (let i = 0; i < P.length - 1; i++) { const a = P[i], b = P[i + 1]; if ((a[1] < 1e-4 && b[1] < 1e-4) || (Math.abs(a[0] - b[0]) < 1e-5 && Math.abs(a[1] - b[1]) < 1e-5)) continue; L.push(limpia(new T.LatheGeometry([new T.Vector2(a[1] * K, a[0] * K), new T.Vector2(b[1] * K, b[0] * K)], n))); }
  if (!L.length) return null; const g = mergeGeometries(L), m = base(s.u, s.a, s.v, s.o), neg = m.determinant() < 0;
  // El perfil puede venir en cualquier sentido: el área dice si las caras miran hacia afuera.
  let A = 0; for (let i = 0; i < P.length - 1; i++) A += P[i][1] * P[i + 1][0] - P[i + 1][1] * P[i][0]; g.applyMatrix4(m); if (neg !== (A < 0)) voltea(g); g.deleteAttribute('normal'); return toCreasedNormals(g, .6);
}
function tuboDe(s) { if (s.p.length < 2) return null; return limpia(new T.TubeGeometry(new T.CatmullRomCurve3(s.p.map(W), false, 'centripetal'), Math.max(8, s.p.length * 6), (s.r[0] ?? 1) * K, 8)); }
function helice(s) {
  const a = new T.Vector3(...s.a).normalize(), u = new T.Vector3(Math.abs(a.x) < .9 ? 1 : 0, Math.abs(a.x) < .9 ? 0 : 1, 0).cross(a).normalize(), v = a.clone().cross(u), n = Math.round(s.n * 18), P = [];
  for (let i = 0; i <= n; i++) { const t = i / n, g = t * s.n * 2 * PI, w = new T.Vector3(...s.o).addScaledVector(a, s.s0 + (s.s1 - s.s0) * t).addScaledVector(u, s.r * Math.cos(g)).addScaledVector(v, s.r * Math.sin(g)); P.push(W(w.toArray())); }
  return limpia(new T.TubeGeometry(new T.CatmullRomCurve3(P), n, (s.rw ?? .45) * K, 6));
}
const forma3 = (s, fino) => (s.k === 'P' ? prisma(s, fino) : s.k === 'L' ? tornea(s) : s.k === 'B' ? limpia(new T.SphereGeometry(s.r * K, 18, 12)).translate(...W(s.o).toArray()) : s.k === 'T' ? tuboDe(s) : s.k === 'H' ? helice(s) : null);

/* ───── De qué está hecha cada pieza ───── */
const PROPIO = { cromo: 'cromo', champan: 'champan', crema: 'crema', bronce: 'laton', laton: 'laton', caliente: 'caliente', fundicion: 'fundicion', caucho: 'goma', negro: 'negro', oscuro: 'oscuro', alu: 'alu', blanco: 'blanco', azul: 'azul', harting: 'gris', chapa: 'inox', logo: 'blanco', mirilla: 'humo', tela: 'tela', ptfe: 'crema', verde: 'manija', amarillo: 'aviso', luzVerde: 'luzVerde', luzAmbar: 'luzAmbar', luzRoja: 'rojo', riel: 'acero', canaleta: 'canaleta', breaker: 'blanco', palanca: 'negro', rele: 'rele', led: 'luzVerde', plc: 'canaleta', pantalla: 'pantalla', borneAzul: 'azul', borne: 'canaleta', borneTierra: 'tierra', hiloNegro: 'negro', hiloAzul: 'azul', hiloRojo: 'rojo', gris: 'pintura', euchner: 'rojo', m12: 'manija' };
function materialDe(i) {
  const n = i.n; if (i.ma === 'inox') return /^bastidor\.(pared|lateral)|cubierta|^armario|tolva/.test(n) ? 'piel' : 'inox'; if (PROPIO[i.ma]) return PROPIO[i.ma];
  if (i.c === 'manguera') return 'cian'; if (/^vidrio/.test(i.c || '')) return 'vidrio'; if (i.c === 'papel') return 'papel'; if (i.c === 'bobina') return 'papelR'; if (i.c === 'lona') return 'lona'; if (i.c === 'sensor') return 'laton'; if (i.c === 'pantalla') return 'pantalla'; if (i.c === 'seta') return 'rojo'; if (i.c === 'piloto') return 'luzVerde'; if (['cable', 'correa'].includes(i.c)) return 'goma'; if (i.c === 'cadena') return 'cadena';
  if (/motor(-[a-z]+)?$|motor-bornes|\.motor-|-bornes$/.test(n.replace(/[#:].*/, '')) && !/eje-motor|polea-motor|pie-motor|escuadra-motor|soporte-motor|rodillo-motor/.test(n)) return 'motorG';
  if (/armario\.(cuerpo|puerta)|hmi\.panel|carter\.(trasera|tapa)/.test(n)) return 'pintura'; if (/armario\.zocalo|ventilador|bancada/.test(n)) return 'oscuro';
  if (/^bastidor\.(pared|base|lateral|viga)|^dosificacion\.tolva/.test(n)) return 'piel'; if (/^resguardos\.(poste|travesano|larguero|perfil)/.test(n)) return 'champan'; if (/^resguardos\.tirador/.test(n)) return 'manija';
  if (/^guias\.(giro|barra)|^corte\.(cuchilla|eje|disco)|^desbobinado\.(cuchilla|rodillo)|^arrastre\.(rodillo|eje)/.test(n)) return 'cromo'; if (/^guias\.rodillo/.test(n)) return 'crema';
  if (/electrovalvula/.test(n)) return 'azul'; if (/manilla|bobina-ev|bisagra|cerradura|pomo|regulador/.test(n)) return 'negro'; if (/aislante/.test(n)) return 'aislante'; if (/resistencia/.test(n)) return 'laton'; if (/fieltro/.test(n)) return 'tela'; if (/muelle/.test(n)) return 'resorte2'; if (/conector/.test(n)) return 'gris';
  return i.t === 'hi' ? 'inox' : i.t === 'lo' ? 'oscuro' : 'acero';
}

/* ───── Movimiento: eje, pivote y cuánto, en las medidas del modelo ───── */
const F = { cierre: [.9, .03, .14, .24], corte: .1, arr: [.28, .62], dosis: [.3, .55], baja: [.14, .27], suelta: .29, sube: [.31, .5], agarra: .95 }, PASO = 28, BAJA = 20;
function ciclo(t) {
  const n = Math.floor(t), u = t - n, [c0, c1, a0, a1] = F.cierre, av = suave(F.arr[0], F.arr[1], u);
  return { u, giro: t * 2 * PI, papel: (n + av) * PASO, av, cierra: u >= c0 ? suave(c0, 1 + c1, u) : u < c1 ? suave(c0 - 1, c1, u) : 1 - suave(a0, a1, u), baja: suave(...F.baja, u) * (1 - suave(...F.sube, u)), agarra: u >= F.agarra ? suave(F.agarra, 1, u) : u <= F.suelta ? 1 - suave(F.suelta - .02, F.suelta, u) : 0, cuchilla: ((u - F.corte + 1) % 1) * 2 * PI, estrella: (n + suave(...F.dosis, u)) * PI / 3 };
}
function regla(n, c) {
  const l = Math.sign(c[0]) || 1, rot = (e, p, f) => ({ rot: e, p, f }), abre = (e) => [l * 2.5 * (1 - e.cierra), 0, 0];
  if (/^motor\.volante/.test(n)) return rot([1, 0, 0], [0, -70, 236], (e) => e.giro); if (/^motor\.(eje-levas|leva|corona)/.test(n)) return rot([1, 0, 0], [0, -40, 236], (e) => e.giro); if (n === 'motor.pinon') return rot([1, 0, 0], [0, -60, 76], (e) => e.giro * 1.5);
  if (/^motor\.(disco-manivela|manivela|rodamiento-manivela)/.test(n)) return rot([0, 1, 0], [c[0], 0, 317], (e) => e.giro);
  if (/^arrastre\.(rodillo|engranaje)/.test(n)) return rot([0, 1, 0], [7 * l, 0, 212], (e) => -l * e.papel / 6); if (n === 'corte.disco-cartucho') return rot([0, 1, 0], [-6, 0, 190], (e) => e.papel / 5); if (/^corte\.(eje-contraste|anillo-contraste)/.test(n)) return rot([0, 1, 0], [7, 0, 190], (e) => -e.papel / 6); if (/^corte\.(cuchilla-rotativa|eje-cuchilla|leva)/.test(n)) return rot([0, 1, 0], [-9, 0, 170], (e) => -e.cuchilla);
  if (/^desbobinado\.(cuchilla|eje-cuchilla)/.test(n)) return rot([1, 0, 0], [0, -146, 361], (e) => -e.papel / 9); if (/^desbobinado\.(balancin|rodillo-balancin)/.test(n)) return rot([1, 0, 0], [0, -150, 300], (e) => Math.sin(e.giro) * .03);
  if (/^desbobinado\.(rodillo|contraste)/.test(n)) { const r = /alto|motorizado/.test(n) ? 6 : n.includes('contraste') ? 4 : 5; return rot([1, 0, 0], [0, c[1], c[2]], (e) => -e.papel / r); }
  if (/^bobina\.(bobina|eje|cono)$/.test(n) && Math.abs(c[2] - 120) < 30) return rot([1, 0, 0], [0, -215, 120], (e) => -e.papel / 62.5); if (n === 'guias.rodillo') return rot([0, 1, 0], [c[0], 0, 325.5], (e) => l * e.papel / 4);
  if (/^dosificacion\.(estrella|eje-estrella|polea)$/.test(n)) return rot([0, 1, 0], [0, 0, 368], (e) => e.estrella); if (/^dosificacion\.(polea-motor|eje-motor)$/.test(n)) return rot([0, 1, 0], [48, 0, 412], (e) => e.estrella * 1.5); if (n === 'salida.tambor') return rot([0, 1, 0], [c[0], 0, 94], (e) => -e.giro * 50 / 2 / PI / 5);
  if (/^soldadura\.(placa-soldante|bloque-calefactor|tapa-ptfe|resistencia|caja-bornes|harting|aislante|lamina|poste-muelle|placa-formato|sensor\.B41|bloque-bisagra|pasador|biela-larga|muelle-lamina)/.test(n)) return { mov: abre };
  if (n === 'soldadura.biela-corta') { const q = [28, 70, 112].reduce((a, b) => (Math.abs(b - c[1] - 3) < Math.abs(a - c[1] - 3) ? b : a)); return rot([0, 0, 1], [l * 23, q - 6, 0], (e) => l * 2.5 * (1 - e.cierra) / 6); }
  if (n === 'soldadura.cuna') return rot([0, 1, 0], [l * 33, 0, 291], (e) => l * .125 * (1 - e.cierra)); if (n === 'soldadura.leva-plancha') return rot([1, 0, 0], [0, -41, 280], (e) => e.giro);
  if (/^pinzas\.(patin|viga|placa-extremo|barra-derecha|brazo|vastago|biela|rotula)/.test(n)) return { mov: (e) => [0, 0, -BAJA * e.baja] }; if (/^pinzas\.(dedo|goma)/.test(n)) return { mov: (e) => [l * 1.4 * (1 - e.agarra), 0, -BAJA * e.baja] };
  if (n === 'film.sobre') return { mov: (e) => [0, 0, (e.u >= F.arr[0] && e.u <= F.arr[1] ? (1 - e.av) * PASO : 0) - BAJA * e.baja], ve: (e) => e.u >= F.arr[0] + .02 || e.u < F.suelta };
  return null;
}

/* ───── Zonas ───── */
// foco: [partes que encuadra, giro, altura, recorte opcional de la caja en centímetros]
const MIRAS = { maquina: [['bastidor', 'armario', 'hmi', 'dosificacion', 'salida', 'bobina'], 27, 14], todoF: [['bastidor', 'dosificacion', 'salida', 'hmi'], 24, 12], bobina: [['bobina'], 128, 14], fotocelula: [['fotocelula'], 38, 16], arrastre: [['arrastre'], 30, 20], soldadura: [['soldadura'], 24, 20, [-34, 34, 84, 128, -6, 52]], corte: [['corte'], 30, 20], dosificacion: [['dosificacion'], 30, 12, [-40, 40, 120, 228, -14, 60]], pinzas: [['pinzas'], 28, 16], salida: [['salida'], 30, 26], motor: [['motor'], 200, 14, [-62, 74, 0, 132, -36, 2]], armario: [['armario'], -62, 12], papel: [['desbobinado', 'guias'], 140, 22], guias: [['guias'], 32, 30], hmi: [['hmi'], 14, 8] };
const PARTES = { bobina: ['bobina'], fotocelula: ['fotocelula'], arrastre: ['arrastre', 'desbobinado', 'guias'], soldadura: ['soldadura'], corte: ['corte'], dosificacion: ['dosificacion'], pinzas: ['pinzas'], salida: ['salida', 'sobres'], motor: ['motor'], armario: ['armario', 'hmi'] };
// Lo que tapa cada zona se quita al acercarse.
const TAPA = { motor: ['carter', 'bobina', 'desbobinado', 'armario', 'film'], papel: ['carter', 'armario'], bobina: ['armario'], guias: ['dosificacion'], fotocelula: ['dosificacion'], corte: ['hmi'], arrastre: ['hmi'], pinzas: ['arrastre', 'hmi'], soldadura: ['hmi'], salida: [] };

export async function crearMaquina(caja3) {
  const D = await fetch(new URL('escena.json?v=1', import.meta.url)).then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); });
  const VISTAS = { maquina: [[-20, 90, 0], [400, 230, 200], 27, 14] }, E = crearEscena(caja3, { aria: 'Modelo 3D de la Schmucker MS235. Arrastra para girarla y toca una parte para ver su historial.', VISTAS, ciclo: 3600, primera: 'maquina' }), { esc, G, grupo } = E;
  const m = (k, color, metalness, roughness, o = {}) => { M[k] = new T.MeshStandardMaterial({ color, metalness, roughness, envMap: M.inox.envMap, envMapIntensity: .95, ...o }); };
  m('cromo', '#d7dad9', .98, .14); m('champan', '#8f7d63', .86, .38); m('crema', '#e4dcc4', 0, .5); m('caliente', '#7d4a33', .7, .46); m('fundicion', '#454d50', .5, .58); m('tela', '#dcd8c8', 0, .95); m('manija', '#1b7d55', .05, .42); m('luzVerde', '#2c9b4a', 0, .35, { emissive: '#1f8a3c', emissiveIntensity: .7 }); m('luzAmbar', '#e59a1c', 0, .35); m('canaleta', '#9ca4a7', 0, .62); m('rele', '#39444b', .05, .5); m('tierra', '#7c9a2b', 0, .55); m('papel', '#f3f1ea', 0, .78, { side: T.DoubleSide }); m('papelR', '#e9e4d6', 0, .82); m('lona', '#1d5c3b', 0, .78); m('motorG', '#27425f', .3, .42); m('pintura', '#c9ccc9', .08, .48); m('aislante', '#b98a4d', 0, .62);
  M.pintura.side = T.DoubleSide;

  const mueve = {}, llave = (n, c, p) => { const r = regla(n, c); if (!r) return p; const k = `${p}~${r.rot ? r.rot + '|' + r.p.map(Math.round) : 'm' + n.replace(/^.*\.(dedo|goma).*/, 'g') + Math.sign(c[0])}|${r.f || r.mov}`, id = mueve[k]?.id || `${p}~${Object.keys(mueve).length}`; if (!mueve[k]) { mueve[k] = { ...r, id }; grupo(id, p).matrixAutoUpdate = false; } return id; };
  let t0 = performance.now();
  for (const i of D.items) {
    const n = i.n.replace(/[#:].*$/, ''); if (n === 'salida.sobre' || n === 'dosificacion.placa-logo' || n === 'armario.placa-logo') continue;
    const mat = materialDe({ ...i, n }), fino = i.p === 'armario' && !/cuerpo|puerta/.test(n), dest = i.pu ? 'armPuerta' : llave(n, i.m, i.p); if (i.pu) grupo('armPuerta', 'armario');
    for (const s of i.g) { const g = forma3(s, fino || i.c === 'papel'); if (g) E.pon(dest, mat, g); }
    if (performance.now() - t0 > 24) { await new Promise((ok) => setTimeout(ok)); t0 = performance.now(); } // no congela la pantalla mientras arma
  }
  /* Tornillería */
  const geo = { hex: new T.CylinderGeometry(1, 1, .7, 6), allen: new T.CylinderGeometry(1, .9, .8, 12) }, P = {}, arr = new T.Vector3(0, 1, 0);
  for (const b of D.pernos) { const c = b.s.reduce((a, p) => a.map((v, i) => v + p[i] / b.s.length), [0, 0, 0]), n = (b.n || '').replace(/[#:].*$/, ''), g = n ? llave(n, c, b.p) : b.p; ((P[g] ??= {})[b.t] ??= []).push(...b.s.map((p) => [p, b.d, b.r])); }
  /* Sobres que lleva la cinta: seis por ciclo */
  const sobre = caja(11, .45, 6.2, .5), SB = new T.InstancedMesh(sobre, M.papel, 42), cel = new T.Matrix4(); SB.castShadow = SB.receiveShadow = true; SB.frustumCulled = false; grupo('sobres').add(SB);
  E.junta();
  for (const g in P) for (const t in P[g]) { const L = P[g][t], I = new T.InstancedMesh(geo[t] || geo.hex, M.acero, L.length); L.forEach(([p, d, r], i) => { const n = new T.Vector3(-d[0], d[2], d[1]).normalize(); I.setMatrixAt(i, new T.Matrix4().compose(W(p).addScaledVector(n, .35 * r * K), new T.Quaternion().setFromUnitVectors(arr, n), new T.Vector3(r, r, r).multiplyScalar(K))); }); I.receiveShadow = true; I.userData.mat = M.acero; grupo(g).add(I); }
  esc.traverse((o) => { if (o.isMesh) o.userData.mat ??= o.material; });

  /* Pantalla y placa */
  esc.updateMatrixWorld(true);
  const pega = (pz, dibuja, res, eje3 = 'z') => { const i = D.items.find((x) => x.n === pz); if (!i) return; const b = new T.Box3(); for (const s of i.g) b.union(new T.Box3().setFromBufferAttribute(forma3(s, 1).attributes.position)); const c = b.getCenter(new T.Vector3()), t = b.getSize(new T.Vector3()), l = letrero(t.x, t.y, res, dibuja); l.position.set(c.x, c.y, b.max.z + .12); l.userData.letra = 1; grupo(i.p).add(l); };
  pega('hmi.pantalla', (g, w, h) => { g.fillStyle = '#dfe5e7'; g.fillRect(0, 0, w, h); g.fillStyle = '#1f3f63'; g.fillRect(0, 0, w, h * .13); g.fillStyle = '#fff'; g.font = `600 ${h * .08}px Arial`; g.fillText('MS235', w * .03, h * .095); for (let i = 0; i < 6; i++) { g.fillStyle = i === 1 ? '#3f9d5b' : '#fff'; g.fillRect(w * (.04 + (i % 3) * .32), h * (.22 + (i > 2) * .3), w * .28, h * .24); g.fillStyle = '#8b979c'; g.fillRect(w * (.07 + (i % 3) * .32), h * (.3 + (i > 2) * .3), w * .18, h * .03); } g.fillStyle = '#b9c2c5'; g.fillRect(0, h * .86, w, h * .14); }, 22);
  pega('dosificacion.placa-logo', (g, w, h) => { g.fillStyle = '#eceae4'; g.fillRect(0, 0, w, h); g.fillStyle = '#23282a'; g.font = `700 ${Math.min(h * .5, w * .15)}px Arial`; g.textAlign = 'center'; g.fillText('SCHMUCKER', w / 2, h * .62); }, 30);

  /* Puerta del armario, sobre su bisagra */
  const cp = new T.Box3(); esc.updateMatrixWorld(true); cp.setFromObject(G.armPuerta); const bis = new T.Vector3(-D.items.filter((i) => /armario\.bisagra/.test(i.n) && i.pu).concat(D.items.filter((i) => /armario\.bisagra/.test(i.n)))[0]?.m[0] * K || cp.min.x, 0, cp.getCenter(new T.Vector3()).z);
  /* Encuadres: salen del tamaño real de cada conjunto */
  for (const v in MIRAS) { const [L, az, el] = MIRAS[v], b = new T.Box3(); for (const g of L) b.expandByObject(G[g]); const k = MIRAS[v][3]; if (k) { b.min.set(k[0], k[2], k[4]); b.max.set(k[1], k[3], k[5]); } const c = b.getCenter(new T.Vector3()), s = b.getSize(new T.Vector3()); VISTAS[v] = [c.toArray(), s.toArray(), az, el]; }

  const libre = crearLibre({ esc, PARTES }); let pieza = '', conPuertas = true; acercar({ lienzo: E.lienzo, cam: E.cam, mando: E.mando, esc, sucio: () => { E.sucio = 2; } });
  function arregla() {
    const f = E.foco, lejos = /^(maquina|todoF)$/.test(f); for (const n in G) G[n].visible = true; G.resguardos.visible = lejos && conPuertas; for (const n of TAPA[f] || []) G[n].visible = false; G.sobres.visible = true;
    esc.traverse((o) => { if (o.isMesh && o.userData.mat) o.material = o.userData.mat; }); for (const n of PARTES[pieza] || (G[pieza] ? [pieza] : [])) G[n].traverse((o) => { if (o.isMesh && o.userData.mat && !o.userData.mat.transparent && !o.isInstancedMesh) o.material = M.ambar; });
    const a = f === 'armario' ? 1.9 : 0; G.armPuerta.matrixAutoUpdate = false; G.armPuerta.matrix.makeTranslation(bis.x, 0, bis.z).multiply(new T.Matrix4().makeRotationY(a)).multiply(new T.Matrix4().makeTranslation(-bis.x, 0, -bis.z)); G.armPuerta.matrixWorldNeedsUpdate = true;
    libre.aplica();
  }
  const q = new T.Quaternion(), A = new T.Matrix4(), B = new T.Matrix4(), C = new T.Matrix4(), ejeW = new T.Vector3(), R = Object.values(mueve).map((r) => ({ ...r, g: G[r.id], piv: r.p && W(r.p), eje: r.rot && new T.Vector3(-r.rot[0], r.rot[2], r.rot[1]) }));
  E.cadaCuadro = (t) => {
    const e = ciclo(t);
    for (const r of R) { if (r.rot) { q.setFromAxisAngle(ejeW.copy(r.eje), -r.f(e)); A.makeTranslation(r.piv.x, r.piv.y, r.piv.z); B.makeTranslation(-r.piv.x, -r.piv.y, -r.piv.z); r.g.matrix.copy(A).multiply(C.makeRotationFromQuaternion(q)).multiply(B); } else { const v = W(r.mov(e)); r.g.matrix.makeTranslation(v.x, v.y, v.z); if (r.ve) r.g.matrix.scale(ejeW.setScalar(r.ve(e) ? 1 : 0)); } r.g.matrixWorldNeedsUpdate = true; }
    // Cada fila cae de las pinzas, se acuesta y viaja por la cinta.
    const p = ((t - .4) % 1 + 1) % 1; for (let j = 0; j < 7; j++) { const a = j === 6 ? p - 1 : p + j, cae = a < 0 ? suave(-.11, 0, a) : 1, x = 84 * cae + 50 * Math.max(0, a), z = 130 + (101.4 - 130) * cae; for (let i = 0; i < 6; i++) { const v = W([x, 28.33 + 16.67 * i, z]); cel.makeRotationZ((1 - cae) * PI / 2).setPosition(v); if (a < -.11) cel.scale(ejeW.setScalar(0)); SB.setMatrixAt(j * 6 + i, cel); } } SB.instanceMatrix.needsUpdate = true;
  };
  E.arranca(); arregla();
  return {
    libre(id, x) { libre.pon(id, x); arregla(); E.sucio = 2; }, aislable: (id) => !!PARTES[id], puertas(v) { conPuertas = v; arregla(); E.sucio = 2; },
    muestra(p) { if (!p.libre) libre.pon(null); E.foco = VISTAS[p.foco] ? p.foco : 'maquina'; pieza = p.pieza || ''; arregla(); caja3.parentNode.classList.toggle('lejos', E.foco === 'maquina'); E.vuela(false, p.dura); },
    para(x) { E.paro = x; E.sucio = 2; }, toca(fn) { E.toca = (n) => { if (n?.includes('carter')) return fn('motor'); const g = n?.find((k) => Object.values(PARTES).some((L) => L.includes(k))); fn(g ? Object.keys(PARTES).find((k) => PARTES[k].includes(g)) : null); }; },
    mira: { ver: (f) => { E.foco = f; arregla(); E.vuela(true); }, E, G, VISTAS, pon: (t) => { E.t = t; E.sucio = 2; } }
  };
}
