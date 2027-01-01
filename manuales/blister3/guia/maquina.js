// Blister 3 (Uhlmann B 1240) en 3D. Todo se construye aquí, sin archivos de modelo.
// Unidades: centímetros. Las posiciones salen de la vista general del manual (pág. 75 del PDF), escalada con
// las medidas de la pág. 39 (5147 mm de largo, vía de llenado a 950 mm); la forma de cada estación, de las págs. 83 a 112.
// Los recorridos se exageran para que se vean y el formato de alvéolos es un ejemplo.
import * as T from 'three';
import { OrbitControls } from 'orbit';
import { mergeGeometries, toCreasedNormals } from 'utils';

const PI = Math.PI, X = (p) => (p - 960) * .3, Y = (p) => (784 - p) * .3125;
const YF = 45, YS = 95, ZF = 17, ANCHO = 14, P = 12, NX = 4, NZ = 3, PX = 3, PZ = 4.2, MOLDE = X(782), SELLO = X(788), GIRO = 7000;
const lim = (x) => Math.min(1, Math.max(0, x)), suave = (a, b, x) => { const k = lim((x - a) / (b - a)); return k * k * (3 - 2 * k); }, mezcla = (a, b, k) => a + (b - a) * k;
const azar = (n) => { const v = Math.sin(n * 91.7) * 43758.5; return v - Math.floor(v); };
const quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ───── Materiales ───── */
const M = {};
function materiales(ren) {
  // Estudio claro pintado con paneles de luz: da los reflejos del acero sin cargar ninguna imagen.
  const s = new T.Scene(), b = new T.BoxGeometry(1, 1, 1), luz = (c, i, x, y, z, w, h, d) => { const m = new T.Mesh(b, new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i) })); m.position.set(x, y, z); m.scale.set(w, h, d); s.add(m); };
  s.add(new T.Mesh(new T.SphereGeometry(50, 32, 16), new T.MeshBasicMaterial({ color: new T.Color('#aab0b0'), side: T.BackSide })));
  luz('#ffffff', 5, 0, 30, 6, 46, .5, 14); luz('#ffffff', 4, -32, 10, 14, .5, 26, 10); luz('#ffffff', 3, 30, 14, 20, .5, 18, 6); luz('#ffffff', 2.2, 4, 6, 40, 12, 26, .5);
  luz('#4b5356', 1, 0, -26, 0, 80, .5, 80); luz('#30383b', 1, 16, 4, 38, 7, 40, .5); luz('#3a4245', 1, -18, 4, 36, 6, 40, .5);
  const g = new T.PMREMGenerator(ren), env = g.fromScene(s, .025).texture; g.dispose();
  const m = (k, color, metalness, roughness, o = {}) => { M[k] = new T.MeshStandardMaterial({ color, metalness, roughness, envMap: env, envMapIntensity: .95, ...o }); };
  const raya = document.createElement('canvas'); raya.width = 256; raya.height = 256; const c = raya.getContext('2d');
  for (let y = 0; y < 256; y++) { const v = 205 + azar(y + 3) * 34; c.fillStyle = `rgb(${v},${v},${v})`; c.fillRect(0, y, 256, 1); }
  const cep = new T.CanvasTexture(raya); cep.wrapS = cep.wrapT = T.RepeatWrapping; cep.repeat.set(1, 3);
  m('placa', '#8f9899', .8, .5, { roughnessMap: cep, bumpMap: cep, bumpScale: .15 });
  m('inox', '#a4acad', .9, .33); m('alu', '#c6cbca', .72, .42); m('acero', '#737e82', .88, .36); m('oscuro', '#3a4347', .7, .44); m('negro', '#23292b', .15, .5); m('goma', '#343b3d', 0, .8);
  m('blanco', '#eceeea', 0, .5); m('laton', '#b89a5c', .85, .36); m('silicona', '#8e4a3a', 0, .6); m('gris', '#8c9597', .1, .6);
  m('azul', '#2466b0', 0, .36); m('cian', '#2fa3c9', 0, .34); m('verde', '#3f7f67', 0, .75); m('naranja', '#f0a21a', .05, .5); m('hapa', '#a9afaf', .35, .5); m('bobinaPvc', '#9dbfd2', .05, .22); m('bobinaAlu', '#c9cdcd', .95, .26);
  m('corte', '#e9e2d2', 0, .85); m('agua', '#3f9fd0', 0, .25); m('cartucho', '#e0703a', .1, .5, { emissive: '#c24a18', emissiveIntensity: .5 }); m('resorte', '#3b464a', .85, .34); m('resorte2', '#9ba5a8', .85, .34); m('marca', '#d0301f', 0, .5); m('producto', '#ecd9a8', 0, .42); m('producto2', '#b9683a', 0, .38);
  m('ambar', '#f58a1f', .25, .42, { emissive: '#d86400', emissiveIntensity: .34 });
  m('vidrio', '#dfeef0', .1, .06, { transparent: true, opacity: .17, depthWrite: false, side: T.DoubleSide });
  m('humo', '#9fb6bd', .1, .08, { transparent: true, opacity: .3, depthWrite: false, side: T.DoubleSide });
  m('pvc', '#ffffff', .05, .12, { transparent: true, opacity: .58, depthWrite: false, side: T.DoubleSide, vertexColors: true });
  m('pvcF', '#7fb4d4', .05, .12, { transparent: true, opacity: .5, depthWrite: false, side: T.DoubleSide });
  m('alveolo', '#ffffff', .05, .1, { transparent: true, opacity: .62, depthWrite: false, side: T.DoubleSide });
  m('foil', '#c9cdcf', .9, .3, { side: T.DoubleSide });
  M.ambarC = new T.MeshStandardMaterial({ color: '#ffbe73', roughness: .85, envMap: env, emissive: '#d86400', emissiveIntensity: .2 }); M.ambarT = new T.MeshStandardMaterial({ color: '#f58a1f', envMap: env, transparent: true, opacity: .75, side: T.DoubleSide, depthWrite: false });
  m('fantasma', '#9fabae', .2, .5, { transparent: true, opacity: .16, depthWrite: false });
}

/* ───── Formas ───── */
const limpia = (g) => { const n = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(n.attributes)) if (k !== 'position' && k !== 'normal') n.deleteAttribute(k); n.clearGroups(); return n; };
function caja(w, h, d, b = .22) { // caja con el canto matado: el canto es lo que atrapa la luz
  b = Math.min(b, w / 3, h / 3, d / 3); const a = [w / 2, h / 2, d / 2], i = a.map((v) => v - b), p = [], tri = (...q) => {
    const [A, B, C] = q.map((v) => new T.Vector3(...v)), n = B.clone().sub(A).cross(C.clone().sub(A)); if (n.dot(A.clone().add(B).add(C)) < 0) p.push(...q[0], ...q[2], ...q[1]); else p.push(...q[0], ...q[1], ...q[2]); };
  const cuad = (A, B, C, D) => { tri(A, B, C); tri(A, C, D); }, v = (eje, s, [u, su], [t, st]) => { const r = []; r[eje] = s * a[eje]; r[u] = su * i[u]; r[t] = st * i[t]; return r; };
  for (const e of [0, 1, 2]) { const u = (e + 1) % 3, t = (e + 2) % 3; for (const s of [-1, 1]) cuad(v(e, s, [u, -1], [t, -1]), v(e, s, [u, 1], [t, -1]), v(e, s, [u, 1], [t, 1]), v(e, s, [u, -1], [t, 1]));
    for (const su of [-1, 1]) for (const st of [-1, 1]) cuad(v(u, su, [t, st], [e, -1]), v(u, su, [t, st], [e, 1]), v(t, st, [e, 1], [u, su]), v(t, st, [e, -1], [u, su])); }
  for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) tri([x * a[0], y * i[1], z * i[2]], [x * i[0], y * a[1], z * i[2]], [x * i[0], y * i[1], z * a[2]]);
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); return g;
}
const cil = (r, h, n = 24, r2 = r) => new T.CylinderGeometry(r2, r, h, n);
const eje = (r, l, n = 24) => cil(r, l, n).rotateX(PI / 2); // acostado, a lo largo de z
const torno = (p, n = 32) => toCreasedNormals(new T.LatheGeometry(p.map((q) => new T.Vector2(...q)), n), .6);
const tubo = (r, ...p) => new T.TubeGeometry(new T.CatmullRomCurve3(p.map((q) => new T.Vector3(...q)), false, 'catmullrom', .5), Math.max(14, p.length * 9), r, 9);
const perilla = (r = 1.5) => mergeGeometries([cil(r * .62, r * .8, 16), ...[0, 1, 2, 3].map((i) => cil(r * .36, r * .72, 10).translate(Math.cos(i * PI / 2) * r * .72, 0, Math.sin(i * PI / 2) * r * .72)), cil(r * .3, r * 1.3, 10).translate(0, -r * .8, 0)].map(limpia));
const rodillo = (r, l) => mergeGeometries([torno([[0, -l / 2], [r, -l / 2], [r, l / 2 - .5], [r * .9, l / 2 - .3], [r * .9, l / 2], [r * .55, l / 2], [r * .5, l / 2 + .5], [0, l / 2 + .5]], 28).rotateX(PI / 2)].map(limpia));
function loft(S) { // cada sección: [y, medio ancho, medio fondo, radio]
  const n = 32, p = [], q = S.map(([y, a, b, r]) => Array.from({ length: n }, (_, i) => { const t = (i + .5) / n * 2 * PI, c = Math.cos(t), s = Math.sin(t), m = 2 + 6 * (1 - r), k = (Math.abs(c) ** m + Math.abs(s) ** m) ** (-1 / m); return [a * c * k, y, b * s * k]; }));
  for (let j = 0; j < S.length - 1; j++) for (let i = 0; i < n; i++) { const A = q[j][i], B = q[j][(i + 1) % n], C = q[j + 1][(i + 1) % n], D = q[j + 1][i]; p.push(...A, ...D, ...C, ...A, ...C, ...B); }
  let g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); return g;
}
const forma = (pts, huecos = []) => { const f = new T.Shape(pts.map((q) => new T.Vector2(...q))); for (const [x, y, r] of huecos) { const h = new T.Path(); h.absarc(x, y, r, 0, 2 * PI, true); f.holes.push(h); } return f; };
// Perfil extruido que devuelve aparte las tapas: así la cara del corte lleva su propio color.
function perfil(f, z0, z1) { const g = new T.ExtrudeGeometry(f, { depth: z1 - z0, bevelEnabled: false, curveSegments: 10 }).translate(0, 0, z0), r = [0, 1].map((m) => { const G = g.groups.find((q) => q.materialIndex === m), n = new T.BufferGeometry(); for (const k of ['position', 'normal']) n.setAttribute(k, new T.BufferAttribute(g.attributes[k].array.slice(G.start * 3, (G.start + G.count) * 3), 3)); return n; }); return { tapa: r[0], lado: r[1] }; }

/* ───── Camino de la película: círculos y el sentido en que los abraza (1 = contrario al reloj) ───── */
function camino(C, paso = .4) {
  const A = []; for (let i = 0; i < C.length - 1; i++) { const a = C[i], b = C[i + 1], dx = b.x - a.x, dy = b.y - a.y; A.push(Math.atan2(dy, dx) - Math.asin((b.d * b.r - a.d * a.r) / Math.hypot(dx, dy))); }
  const en = (c, t) => [c.x + c.d * c.r * Math.sin(t), c.y - c.d * c.r * Math.cos(t)], p = [en(C[0], A[0])];
  for (let i = 1; i < C.length; i++) { const c = C[i]; p.push(en(c, A[i - 1])); if (i === C.length - 1) break; let g = (A[i] - A[i - 1]) * c.d; g = ((g % (2 * PI)) + 2 * PI) % (2 * PI); if (g > 6) g = 0; const n = Math.max(2, Math.ceil(g * 9)); for (let k = 1; k <= n; k++) p.push(en(c, A[i - 1] + c.d * g * k / n)); }
  const S = [0]; for (let i = 1; i < p.length; i++) S.push(S[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
  const L = S.at(-1), N = Math.ceil(L / paso), q = []; let j = 0; for (let i = 0; i <= N; i++) { const s = L * i / N; while (j < S.length - 2 && S[j + 1] < s) j++; const k = (s - S[j]) / (S[j + 1] - S[j] || 1); q.push([mezcla(p[j][0], p[j + 1][0], k), mezcla(p[j][1], p[j + 1][1], k)]); }
  return { L, q, en(s) { const u = lim(s / L) * N, i = Math.min(N - 1, Math.floor(u)), k = u - i, a = q[i], b = q[i + 1]; return [mezcla(a[0], b[0], k), mezcla(a[1], b[1], k), Math.atan2(b[1] - a[1], b[0] - a[0])]; },
    busca(x, y) { let m = 1e9, r = 0; q.forEach((a, i) => { const d = Math.hypot(a[0] - x, a[1] - y); if (d < m) { m = d; r = i; } }); return L * r / N; } };
}
function cinta(pts, z0, z1, mat) {
  const p = [], n = [], ix = []; pts.forEach(([x, y], i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], t = Math.atan2(b[1] - a[1], b[0] - a[0]); p.push(x, y, z0, x, y, z1); n.push(-Math.sin(t), Math.cos(t), 0, -Math.sin(t), Math.cos(t), 0); if (i) ix.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2 - 1, i * 2 + 1, i * 2); });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); g.setIndex(ix); const m = new T.Mesh(g, mat); m.renderOrder = 3; return m;
}
const R = (px, py, d, r = 2.6) => ({ x: X(px), y: Y(py), r, d });
function caminos() {
  const arma = (px) => camino([R(1122, 682, 1, 16), R(1046, 634, 1), R(1031, 690, -1), { x: X(1010), y: YF - 2.6, r: 2.6, d: 1 }, { x: X(225), y: YF + 9, r: 9, d: -1 }, { x: px, y: 69.5, r: 5.5, d: -1 }, { x: X(212), y: YS - 9, r: 9, d: -1 },
    { x: X(1172), y: YS + 2.6, r: 2.6, d: 1 }, R(1157, 343, 1), R(1138, 378, -1), R(1122, 330, 1), R(1035, 351, 1, 13)]);
  // El péndulo de la izquierda es el que da la cuenta: se mueve hasta que al sellado llega un número entero de pasos.
  const dif = (px) => { const c = arma(px); return (c.busca(SELLO, YS) - c.busca(MOLDE, YF)) / P; }; let a = X(185), b = X(150); const meta = Math.ceil(dif(a)); for (let i = 0; i < 18; i++) { const m = (a + b) / 2; if (dif(m) < meta) a = m; else b = m; }
  const pvc = arma(a); pvc.pendulo = a;
  const foil = camino([R(902, 388, 1, 12), R(842, 345, 1, 2.2), R(829, 372, -1, 2.2), R(816, 345, 1, 2.2), R(801, 372, -1, 2.2), R(790, 322, -1, 2.2), R(856, 306, 1, 2.2), R(856, 256, 1, 2.2), R(829, 280, -1, 2.2), R(806, 250, 1, 2.2), R(768, 268, -1, 2.2), R(732, 256, 1, 2.2), R(748, 306, -1, 2.2), { x: X(757), y: YS + 2.55, r: 2.2, d: 1 }, { x: X(1400), y: YS + 2.55, r: 2.2, d: 1 }]);
  return { pvc, foil };
}

/* ───── Letreros pintados ───── */
function letrero(w, h, res, f) { const c = document.createElement('canvas'); c.width = w * res; c.height = h * res; const g = c.getContext('2d'); g.scale(res, res); f(g, w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: t, roughness: .55, envMap: M.inox.envMap, envMapIntensity: .6, transparent: true })); }

export const NOMBRES = { rollo: 'Rollo de PVC', juntas: 'Sensor de juntas', tunel: 'Túnel', indicador: 'Indicador de altura', guias: 'Rodamientos lineales', molde: 'Molde', moldeArriba: 'Molde de arriba', moldeAbajo: 'Molde de abajo', agua: 'Agua de enfriamiento', aire: 'Aire de soplado', pre: 'Preestirado', resortes: 'Arandelas', leva: 'Leva, detrás de la placa', avance: 'Pinzas',
  sFoil: 'Aluminio', sPvc: 'PVC', sCalor: 'Plancha caliente', sPlanchas: 'Planchas de sellado', sAbajo: 'Plancha de abajo', sResortes: 'Arandelas', sAgua: 'Agua', sLeva: 'Leva, detrás de la placa', sFrio: 'Enfriamiento', sAvance: 'Pinzas', vuelta: 'Péndulo', llenado: 'Cepillado', tolva: 'Tolva', impresora: 'Impresora', troquel: 'Troquel', perfora: 'Perforado', residuo: 'Sobrante', salida: 'Salida', panel: 'Pantalla' };
// centro, tamaño que debe caber, giro y altura de la cámara (grados)
const VISTAS = { maquina: [[-6, 92, -6], [500, 196, 60], -36, 14], maquinaS: [[-28, 92, -6], [500, 196, 60], 30, 13], todo: [[-64, 44, 15], [248, 46, 26], -16, 15], rollo: [[35, 36, 14], [56, 40, 24], -22, 14], tunel: [[-20, 44, 14], [50, 34, 20], -18, 15], dos: [[-32, 43, 14], [66, 42, 22], -18, 14], formado: [[MOLDE, 42.5, 15], [23, 33, 8], -17, 11], salida: [[-66, 44, 15], [42, 24, 16], -24, 20], avance: [[X(470), 46, 17], [38, 18, 22], -24, 24],
  sTodo: [[-30, 118, 12], [96, 78, 24], -16, 9], sello: [[SELLO, 98.5, 15], [25, 41, 8], -16, 10], sFrio: [[-41, 95, 16], [30, 20, 14], -18, 14], sAvance: [[-19, 93, 16], [36, 24, 18], -18, 15],
  vuelta: [[X(185), 70, 15], [56, 62, 20], -24, 9], llenado: [[X(345), 122, 14], [98, 72, 28], -24, 16], impresion: [[22, 172, 0], [150, 62, 40], -20, 9], troquel: [[34, 102, 15], [54, 50, 24], 18, 13], salida2: [[X(1470), 92, 14], [170, 44, 26], 26, 20] };

export function crearMaquina(caja3) {
  const lienzo = document.createElement('canvas'); lienzo.setAttribute('aria-label', 'Modelo 3D de la Blister 3. Arrastra para girarla.'); lienzo.setAttribute('role', 'img');
  const ren = new T.WebGLRenderer({ canvas: lienzo, antialias: true, alpha: true, powerPreference: 'high-performance' });
  ren.toneMapping = T.ACESFilmicToneMapping; ren.toneMappingExposure = 1.02; ren.shadowMap.enabled = true; ren.shadowMap.type = T.PCFSoftShadowMap; materiales(ren);
  caja3.append(lienzo); const marca = document.createElement('div'); marca.className = 'marca3'; marca.hidden = true; caja3.append(marca);
  const esc = new T.Scene(), cam = new T.PerspectiveCamera(26, 1, 10, 4000), sol = new T.DirectionalLight('#fff6ea', 2.1); esc.add(sol, sol.target, new T.HemisphereLight('#ffffff', '#8d9694', .55)); sol.castShadow = true; sol.shadow.mapSize.set(1536, 1536); sol.shadow.bias = -.0006; sol.shadow.normalBias = .12;
  const mando = new OrbitControls(cam, lienzo); mando.enableDamping = true; mando.dampingFactor = .09; mando.enablePan = false; mando.maxPolarAngle = 1.72; mando.minPolarAngle = .35; mando.rotateSpeed = .75;
  const { pvc, foil } = caminos(), sMolde = pvc.busca(MOLDE, YF), sSello = pvc.busca(SELLO, YS), sTroquel = sSello + 7 * P, XT = SELLO + 7 * P, XPER = SELLO + 5 * P, XFRIO = SELLO + P;

  /* Piezas: se juntan por grupo y material para dibujar poco. */
  const G = {}, lotes = {}; // grupo → nodo, grupo → material → geometrías
  const grupo = (n, padre) => { if (!G[n]) { G[n] = new T.Group(); G[n].name = n; (padre ? grupo(padre) : esc).add(G[n]); } return G[n]; };
  const pon = (n, mat, g, x = 0, y = 0, z = 0) => { grupo(n); ((lotes[n] ??= {})[mat] ??= []).push(limpia(g).translate(x, y, z)); };
  const nudo = (n, x, y, z, mat = 'negro', r = 1.5, gira) => { const g = perilla(r); if (gira) gira(g); pon(n, mat, g, x, y, z); };
  const tornillos = (n, L, z, r = .42) => L.forEach(([x, y]) => pon(n, 'oscuro', eje(r, .5, 10), x, y, z));
  grupo('mesa'); for (const k of ['pre', 'preF', 'mAba', 'mAbaF', 'aire', 'aguaAba', 'aguaAbaF', 'resortes', 'mesaB']) grupo(k, 'mesa');
  grupo('sMesa'); for (const k of ['sAba', 'sAbaF', 'sAguaB', 'sAguaBF', 'sMesaB']) grupo(k, 'sMesa');
  grupo('sCab'); for (const k of ['sCal', 'sCalF', 'sCart', 'sCartF']) grupo(k, 'sCab');
  for (const k of ['carro', 'sCarro']) grupo(k); for (const k of ['movA', 'movB', 'carroB']) grupo(k, 'carro'); for (const k of ['sMovA', 'sMovB']) grupo(k, 'sCarro');

  /* Cuerpo: placa, gabinetes, piso de la máquina y patas */
  const placa = new T.BoxGeometry(X(1208) - X(728), 145, 1.2); { const a = placa.attributes.uv; for (let i = 0; i < a.count; i++) a.setXY(i, a.getX(i) * 2, a.getY(i) * 2); }
  const mPlaca = new T.Mesh(placa, M.placa); mPlaca.position.set((X(728) + X(1208)) / 2, 80.5, -.6); mPlaca.receiveShadow = true; grupo('placa').add(mPlaca);
  pon('cuerpo', 'inox', caja(147, 148, 50, .8), X(965), 80, -29); pon('cuerpo', 'hapa', caja(70, 146, 56, .8), X(1322), 80, -30);
  pon('cuerpo', 'inox', caja(150, 5, 100, .6), X(968), 5.6, -3); pon('cuerpo', 'inox', caja(146, 2.4, 46, .5), X(968), 154.2, 21); pon('cuerpo', 'acero', caja(150, 1.2, 102, .3), X(968), 8.4, -3);
  for (const x of [740, 1195, 1410]) for (const z of [-44, 36]) if (x < 1300 || z < 0) { pon('cuerpo', 'acero', cil(1.1, 4), X(x), 2.4, z); pon('cuerpo', 'goma', cil(3.4, 1, 24, 2.8), X(x), .5, z); }
  for (const [a, b] of [[1228, 1310], [1318, 1424]]) { pon('cuerpo', 'alu', caja((b - a) * .3, 128, .8, .3), X((a + b) / 2), 80, -1.6); pon('cuerpo', 'negro', caja(.9, 9, 1.2), X(b) - 2.4, 88, -.8); }
  tornillos('cuerpo', [[735, 300], [735, 770], [966, 300], [1200, 300], [1200, 770]].map(([a, b]) => [X(a), Y(b)]), .2, .6);
  // Puertas transparentes: solo estorban al acercarse, así que se quitan.
  for (const [a, b] of [[728, 966], [969, 1208]]) { const w = (b - a) * .3, x = X((a + b) / 2); pon('puertas', 'vidrio', new T.BoxGeometry(w - 4, 138, .5), x, 81, 43.5); for (const s of [-1, 1]) pon('puertas', 'alu', caja(1.8, 143, 1.8, .4), x + s * (w / 2 - 1), 81, 43.5); pon('puertas', 'alu', caja(w - 3, 1.6, 1.6, .3), x, 10.5, 43.5); }
  pon('puertas', 'vidrio', new T.BoxGeometry(.5, 138, 42), X(1208), 81, 22); pon('puertas', 'acero', caja(1.4, 12, 2), X(958), 88, 45.3); pon('puertas', 'acero', caja(1.4, 12, 2), X(977), 88, 45.3);

  /* Ala izquierda: por abajo va el PVC formado y por arriba se llena */
  pon('ala', 'inox', caja(X(735) - X(182), 50, 2.4, .5), (X(182) + X(735)) / 2, 69, 1); pon('ala', 'inox', caja(X(735) - X(182), 2.4, 44, .4), (X(182) + X(735)) / 2, 41.2, 20);
  pon('ala', 'acero', caja(X(735) - X(200), 3.6, 1, .3), (X(200) + X(735)) / 2, 40.6, 42.4); pon('ala', 'alu', caja(X(740) - X(212), 2, 19, .3), (X(212) + X(740)) / 2, YS - 3.1, ZF);
  for (const z of [ZF - 8.3, ZF + 8.3]) pon('ala', 'acero', caja(X(740) - X(212), 1.5, 1.8, .3), (X(212) + X(740)) / 2, YS - 1.3, z);
  for (const x of [330, 528, 690]) { pon('ala', 'alu', caja(2, 12, 2.4), X(x), 85, 4); pon('ala', 'alu', caja(2.4, 2.6, 22), X(x), 90, 13); }
  { const c = forma([[X(182), 95], [X(182) - 4, 97], [X(95), 86], [X(95), 52], [X(182), 39.5]]), g = perfil(c, -1, 1); pon('ala', 'inox', g.tapa); pon('ala', 'inox', g.lado); for (const [a, b] of [[[X(182) - 3, 97], [X(95), 86]], [[X(95), 86], [X(95), 52]], [[X(95), 52], [X(182), 40]]]) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); pon('ala', 'inox', caja(l, 1, 42, .2).rotateZ(Math.atan2(b[1] - a[1], b[0] - a[0])), (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 20); } }
  pon('ala', 'alu', caja(5, 34, 5, .7), X(188), 24, 20); pon('ala', 'acero', cil(1.3, 7), X(188), 4.6, 20); pon('ala', 'goma', cil(4.6, 1.4, 28, 3.4), X(188), .7, 20); pon('ala', 'alu', caja(4, 3, 34, .6), X(188), 38.4, 20);

  /* Rollo de PVC */
  const eR = (n, x, y, r, l, col, dentro = 4.4) => { pon(n, col, torno([[dentro, -l / 2], [r, -l / 2], [r, l / 2], [dentro, l / 2], [dentro, -l / 2]], 72).rotateX(PI / 2), x, y, ZF); pon(n, 'blanco', torno([[3.7, -l / 2 - .1], [4.6, -l / 2 - .1], [4.6, l / 2 + .3], [3.7, l / 2 + .3]], 48).rotateX(PI / 2), x, y, ZF); for (let k = 1; k < 5; k++) pon(n, 'acero', new T.TorusGeometry(dentro + (r - dentro) * k / 5, .05, 4, 64), x, y, ZF + l / 2); };
  const arbol = (n, x, y) => { pon(n, 'alu', torno([[0, 0], [5.6, 0], [5.6, 1.6], [3.6, 1.8], [3.6, 27], [3.2, 27.4], [3.2, 30], [2, 30.2], [1.9, 32.4], [.6, 32.6], [0, 32]], 40).rotateX(PI / 2), x, y, 0); for (let i = 0; i < 3; i++) { const a = i * 2 * PI / 3 + .4; pon(n, 'oscuro', caja(.9, .9, 8, .2).rotateZ(a), x + Math.cos(a) * 3.3, y + Math.sin(a) * 3.3, 25.6); } };
  const gR = grupo('giro', 'rollo'), gA = grupo('sGiro', 'sFoil'), gS = grupo('rGiro', 'residuo'); gR.position.set(X(1122), Y(682), 0); gA.position.set(X(902), Y(388), 0); gS.position.set(X(1035), Y(351), 0);
  eR('giro', 0, 0, 16, ANCHO, 'bobinaPvc'); arbol('giro', 0, 0); eR('sGiro', 0, 0, 12, ANCHO - .4, 'bobinaAlu'); arbol('sGiro', 0, 0);
  pon('rGiro', 'blanco', torno([[2, 0], [15, 0], [15, .5], [2, .6]], 64).rotateX(PI / 2), 0, 0, ZF + 8); pon('rGiro', 'bobinaAlu', eje(13, 13, 64), 0, 0, ZF); arbol('rGiro', 0, 0); pon('rGiro', 'negro', caja(1.4, 8, 1.4, .4).rotateZ(.9), 3, -3.6, 30);
  pon('rollo', 'alu', rodillo(2.6, 24), X(1046), Y(634), 12.5); pon('rollo', 'alu', rodillo(2.6, 24), X(1010), YF - 2.6, 12.5);
  const pend = grupo('pendulo', 'rollo'); pend.position.set(X(1072), Y(668), 0); { const dx = X(1031) - X(1072), dy = Y(690) - Y(668), a = Math.atan2(dy, dx), l = Math.hypot(dx, dy); pon('pendulo', 'alu', rodillo(2.6, 24), dx, dy, 12.5); pon('pendulo', 'acero', caja(l + 3, 2.6, 1, .3).rotateZ(a), dx / 2, dy / 2, 2); pon('pendulo', 'oscuro', eje(1.5, 4), 0, 0, 2); for (let i = 1; i < 7; i++) pon('pendulo', 'negro', eje(.42, 1.1, 10), dx * i / 7, dy * i / 7, 2.1); }
  for (const y of [Y(430), Y(600)]) { pon('cuerpo', 'alu', caja(3, 15, 3, .4), X(1196), y, 2); for (let i = -2; i < 3; i++) pon('cuerpo', 'oscuro', eje(.5, 3.4, 10), X(1196), y + i * 2.6, 2.2); }
  pon('juntas', 'alu', caja(3, 2.4, 12, .3), X(980), Y(606), 6); pon('juntas', 'cian', caja(3, 6.5, 4.6, .4), X(980), Y(620), 13); pon('juntas', 'verde', cil(.4, .5, 12), X(980), Y(606) + 1.6, 13); pon('juntas', 'negro', tubo(.35, [X(980), Y(606) + 1, 10], [X(980), Y(590), 9], [X(985), Y(580), 1]));

  /* Túnel: dos placas que se cierran (manual, pág. 85) */
  const T0 = -41, T1 = -3, TC = (T0 + T1) / 2, TL = T1 - T0;
  for (const [n, s] of [['tArriba', 1], ['tAbajo', -1]]) { const y = (v) => YF + s * v;
    pon(n, 'alu', caja(TL, 1.1, 20, .2), TC, y(2.9), ZF); pon(n, 'silicona', caja(TL - 1, .9, 19.2, .3), TC, y(3.9), ZF); for (const x of [TC - 9.5, TC + 9.5]) { pon(n, 'oscuro', caja(15, .5, 12, .2), x, y(4.5), ZF); pon(n, 'silicona', tubo(.55, [x + 4, y(4.8), ZF + 4], [x + 8, y(5.6), ZF + 6], [T1 + 1, y(5.2), ZF + 4], [T1 + 2.6, y(9), ZF - 3], [T1 + 2, 22, 6])); }
    pon(n, 'alu', caja(25, 2.2, 13, .3), TC, y(7.4), ZF); pon(n, 'alu', caja(29, 1.3, 17, .3), TC, y(10), ZF); for (const x of [-11.5, 11.5]) for (const z of [-6, 6]) { pon(n, 'acero', cil(.75, 9), TC + x, y(7.4), ZF + z); pon(n, 'acero', cil(1.5, 1.2, 20), TC + x, y(5.4), ZF + z); tornillos(n, [[TC + x, y(7.4)]], ZF + 6.6, .5); nudo(n, TC + x, y(12.6), ZF + z, 'negro', 1.5, (g) => s < 0 && g.rotateX(PI)); } }
  pon('tunelC', 'alu', caja(9, 31, 7, .5), TC, YF, 3.4); pon('tunelC', 'alu', caja(4, 3, 9), T0 + 1, YF + 7.2, ZF + 2); pon('tunelC', 'goma', tubo(1.5, [T0 + 2, YF + 8.4, 14], [T0 + 2.6, YF + 14, 9], [T0 + 5, YF + 18, 1])); for (const y of [0, 7]) { pon('tunelC', 'gris', caja(10, 4.6, 5, .6), T1 + 4, 14 + y, 4); pon('tunelC', 'laton', cil(1, 1.6).rotateZ(PI / 2), T1 - 1.6, 14 + y, 4.6); }
  pon('indicador', 'alu', caja(6, 5, 5, .4), TC, 29, ZF + 3); pon('indicador', 'negro', caja(3.6, 5.6, 2.4, .5), TC, 28.6, ZF + 6.6); pon('indicador', 'blanco', caja(2.3, 1, .3, .1), TC, 30.2, ZF + 7.9); pon('indicador', 'alu', eje(1, 1.4), TC, 27.5, ZF + 8.2);

  /* Molde en corte: la mitad de adelante se quita para ver los alvéolos por dentro */
  const filas = [-1.5, -.5, .5, 1.5].map((i) => i * PX), ALTO = .95, MED = .86, BY = ZF, ZA = ZF - 7.6, ZB = ZF + 7.6, arr = YF + 1.15;
  const arco = (x, s, n = 10) => Array.from({ length: n + 1 }, (_, i) => { const t = PI * i / n; return [x - MED * 1.06 * Math.cos(t), s * ALTO * 1.1 * Math.sin(t) ** .7]; });
  const halves = (n, f, mat, x, y) => { const a = perfil(f, ZA, BY), b = perfil(f, BY, ZB); pon(n, mat, a.lado, x, y, 0); pon(n, 'corte', a.tapa, x, y, 0); pon(n + 'F', mat, b.lado, x, y, 0); pon(n + 'F', mat, b.tapa, x, y, 0); };
  const canal = (n, mat, r, x, y) => { pon(n, mat, eje(r, 7.45, 20), x, y, ZF - 3.8); pon(n + 'F', mat, eje(r, 7.45, 20), x, y, ZF + 3.75); };
  halves('mArr', forma([[-6.3, 0], ...filas.flatMap((x) => arco(x, 1)), [6.3, 0], [6.3, 6], [-6.3, 6]], [-3, 0, 3].map((x) => [x, 3.7, .62])), 'alu', MOLDE, arr);
  for (const x of [-3, 0, 3]) { canal('aguaArr', 'agua', .56, MOLDE + x, arr + 3.7); pon('mArr', 'oscuro', cil(.12, 2.4, 8), MOLDE + x + 1.5, arr + 2.2, ZF - .02); } pon('mArr', 'oscuro', cil(.12, 2.4, 8), MOLDE - 4.5, arr + 2.2, ZF - .02);
  pon('cabezal', 'acero', caja(15, 8.4, 20, .5), MOLDE, arr + 10.3, ZF - 2); pon('cabezal', 'acero', caja(20, 10, 9, .5), MOLDE, arr + 10, 4); tornillos('cabezal', [[-5, 2.6], [5, 2.6], [-5, -2.6], [5, -2.6]].map(([x, y]) => [MOLDE + x, arr + 10.3 + y]), ZF + 8, .55); for (const x of [-4.4, 4.4]) { pon('cabezal', 'acero', cil(1.5, 1.6, 6), MOLDE + x, arr + 15.2, ZF + 3); pon('cabezal', 'acero', cil(.7, 3), MOLDE + x, arr + 16, ZF + 3); } nudo('cabezal', MOLDE, arr + 16.4, ZF - 3, 'blanco', 1.7);
  for (const [d, c] of [[-1, 'cian'], [1, 'azul']]) { pon('aguaArr', 'negro', cil(.75, 2.2, 14).rotateZ(PI / 2), MOLDE + d * 7.3, arr + 3.7, ZF + 4); pon('aguaArr', c, tubo(.45, [MOLDE + d * 8.2, arr + 3.7, ZF + 4], [MOLDE + d * 10.4, arr + 4.6, ZF + 3.4], [MOLDE + d * 11, arr + 9, ZF - 3], [MOLDE + d * 10.6, arr + 12, 1])); }
  // Abajo: los punzones del preestirado van dentro del molde y el aire entra por el costado.
  const ran = filas.flatMap((x) => [[x - .62, 0], [x - .62, -4.6], [x + .62, -4.6], [x + .62, 0]]);
  halves('mAba', forma([[-6.3, 0], ...ran, [6.3, 0], [6.3, -6.2], [-6.3, -6.2]].reverse(), [-3, 0, 3].map((x) => [x, -2.6, .55])), 'alu', MOLDE, YF);
  for (const x of [-3, 0, 3]) canal('aguaAba', 'agua', .5, MOLDE + x, YF - 2.6);
  for (const x of filas) { for (let j = -1; j <= 1; j++) pon(j > 0 ? 'preF' : 'pre', 'laton', caja(.8, 4.2, 2, .16), MOLDE + x, YF - 2.4, ZF + j * PZ - (j ? 0 : .05)); }
  pon('mesaB', 'acero', caja(15, 1.8, 17, .3), MOLDE, YF - 7.1, ZF); pon('mesaB', 'acero', caja(15, 3.2, 17, .4), MOLDE, YF - 12.4, ZF); pon('mesaB', 'oscuro', caja(8, 4, 20, .4), MOLDE, YF - 12.4, -4); tornillos('mesaB', [-5, 5].map((x) => [MOLDE + x, YF - 12.4]), ZF + 8.6, .6);
  const muelle = (n, x, y0, y1, z, juegos, por) => { const h = (y1 - y0) / juegos; for (let i = 0; i < juegos; i++) for (let k = 0; k < por; k++) { const d = (i % 2 ? 1 : -1), a = y0 + i * h + k * .13 + .05, f = h - por * .13; pon(n, i % 2 ? 'resorte2' : 'resorte', torno([[.72, d > 0 ? a : a + f], [1.75, d > 0 ? a + f : a], [1.75, (d > 0 ? a + f : a) + .1], [.72, (d > 0 ? a : a + f) + .1]], 26), x, 0, z); } };
  for (const x of [-5.4, 5.4]) for (const z of [-6, 6]) { const a = MOLDE + x, b = ZF + z; muelle('resortes', a, YF - 10.8, YF - 8, b, 6, 2); pon('resortes', 'inox', cil(.6, 10), a, YF - 12.6, b); pon('resortes', 'acero', cil(1.1, 1.2), a, YF - 14.6, b); pon('resortes', 'oscuro', cil(1.15, .9, 6), a, YF - 16, b); pon('resortes', 'oscuro', cil(1.15, 1.3, 6), a, YF - 17.3, b); }
  pon('preC', 'acero', cil(2.1, 6.4), MOLDE, YF - 17.2, ZF); grupo('mesa').add(grupo('preC')); pon('preC', 'inox', caja(2.4, 7, .8, .2), MOLDE, YF - 18, ZF + 2.6); nudo('preC', MOLDE, YF - 22, ZF, 'negro', 1.8, (g) => g.rotateX(PI));
  // El aire entra por el lado, no por abajo: la manguera se ve completa.
  for (const [i, z] of [[0, -3], [1, 3]]) { pon('aire', 'negro', cil(.8, 2.4, 14).rotateZ(PI / 2), MOLDE - 7.4, YF - 5.3, ZF + z); pon('aire', i ? 'cian' : 'azul', tubo(.5, [MOLDE - 8.4, YF - 5.3, ZF + z], [MOLDE - 11, YF - 6.4, ZF + z + 1], [MOLDE - 11.4, YF - 14, ZF + z], [MOLDE - 7, YF - 23, ZF + z - 4], [MOLDE - 9, 15, 1])); }
  for (const [d, c] of [[-1, 'azul'], [1, 'cian']]) { pon('aguaAba', 'negro', cil(.75, 2, 14).rotateZ(PI / 2), MOLDE + d * 7.2, YF - 2.6, ZF - 1); pon('aguaAba', c, tubo(.45, [MOLDE + d * 8, YF - 2.6, ZF - 1], [MOLDE + d * 10.6, YF - 4, ZF - 1.4], [MOLDE + d * 11.4, YF - 12, ZF - 5], [MOLDE + d * 11, YF - 17, 1])); }
  for (const x of [-8.6, 8.6]) { pon('guias', 'inox', cil(1, 42), MOLDE + x, YF - 2, 4.4); pon('guias', 'alu', caja(3.6, 2.6, 5, .4), MOLDE + x, 64.4, 3); pon('guias', 'alu', caja(3.6, 2.6, 5, .4), MOLDE + x, 21, 3); } grupo('guiasC', 'mesa'); for (const x of [-8.6, 8.6]) pon('guiasC', 'alu', caja(3.8, 6.4, 4.8, .5), MOLDE + x, YF - 11, 4.4);
  // Accionamiento (manual, pág. 337): polea con marca roja y flecha, detrás de la placa. Su sitio exacto es aproximado.
  const motriz = (n, x, y) => { grupo(n + 'Giro', n).position.set(x, y, 0); const k = n + 'Giro'; pon(k, 'acero', torno([[0, -1.6], [8.6, -1.6], [8.6, -1.2], [8.1, -1.1], [8.1, 1.1], [8.6, 1.2], [8.6, 1.6], [6.9, 1.6], [6.7, .9], [2.6, .9], [2.4, 2.4], [0, 2.4]], 60).rotateX(PI / 2), 0, 0, -13); pon(k, 'marca', caja(.9, 1.9, .5, .1), 0, 7.7, -11.3); { const f = new T.Shape(); f.absellipse(0, 0, 4.6, 3.2, 0, 2 * PI); const g = perfil(f, -8.4, -5.6); pon(k, 'laton', g.lado); pon(k, 'laton', g.tapa); } pon(k, 'inox', eje(1.3, 12), 0, 0, -8);
    pon(n, 'inox', forma0([[-.9, 0], [.9, 0], [.9, 3.4], [0, 4.6], [-.9, 3.4]]).rotateZ(PI), x, y + 13.4, -11.2); pon(n, 'goma', tubo(.7, [x - 8.4, y, -13], [x - 9.4, y - 10, -13], [x - 11, y - 16, -13])); pon(n, 'goma', tubo(.7, [x + 8.4, y, -13], [x + 6, y - 10, -13], [x + 2, y - 16, -13])); };
  const forma0 = (p) => { const g = perfil(forma(p), 0, .6); return mergeGeometries([g.tapa, g.lado]); };
  motriz('leva', MOLDE, 24.6); pon('mesaB', 'acero', eje(1.5, 3), MOLDE, YF - 16, -7); pon('mesaB', 'oscuro', caja(3, 4.6, 2, .3), MOLDE, YF - 14, -9.4);

  /* Guía después del molde y agua de la placa (manual, pág. 87) */
  pon('guiaSal', 'alu', caja(19, 2.6, 20, .3), -74.5, YF - 2, ZF); pon('guiaSal', 'alu', caja(14, 1.5, 17, .3), -75, YF + 2.5, ZF); nudo('guiaSal', -71, YF + 4.6, ZF + 6, 'negro', 1.7); nudo('guiaSal', -79, YF + 4.6, ZF - 5, 'negro', 1.7); for (const x of [-80, -74, -69]) pon('aguaSal', 'agua', eje(.6, .5, 16), x, YF - 2, ZF + 10.1);
  /* Pinzas de abajo (manual, pág. 88) */
  const pinza = (a, b, x, y, sup = 1) => { pon(a, 'alu', caja(3, 3.2, 18, .35), x, y + 2.6, ZF); pon(a, 'oscuro', caja(2.2, .6, 15, .15), x, y + .95, ZF); pon(b, 'alu', caja(3, 2.4, 18, .35), x, y - 2.9, ZF); pon(b, 'oscuro', caja(2.2, .6, 15, .15), x, y - 1.5, ZF); if (sup) for (const z of [-5, 5]) { pon(a, 'acero', cil(.6, 3), x, y + 5, ZF + z); nudo(a, x, y + 6.8, ZF + z, 'negro', 1.1); } };
  const XFIJA = X(497), XMOV = X(478); pinza('fijaA', 'fijaB', XFIJA, YF); pinza('movA', 'movB', XMOV, YF); pon('carroB', 'acero', caja(7, 2, 16, .3), XMOV, YF - 6.6, ZF); pon('carroB', 'acero', caja(2, 3, 12, .3), XMOV, YF - 4.6, ZF);
  pon('avCuerpo', 'inox', caja(46, 1, 3, .2), X(430), YF - 8.4, ZF - 6); pon('avCuerpo', 'inox', caja(46, 1, 3, .2), X(430), YF - 8.4, ZF + 6); for (const [x, r] of [[X(372), 5], [X(484), 3.4]]) pon('avCuerpo', 'oscuro', torno([[.9, -1.2], [r, -1.2], [r, 1.2], [.9, 1.2]], 36).rotateX(PI / 2), x, 30, ZF); pon('avCuerpo', 'goma', caja(33, .5, 2.2, .1).rotateZ(.045), X(428), 34.3, ZF); pon('avCuerpo', 'goma', caja(33, .5, 2.2, .1).rotateZ(-.045), X(428), 25.7, ZF); pon('avCuerpo', 'negro', eje(3.4, 14), X(372), 30, 6);
  pon('avCaja', 'inox', caja(56, 24, 1, .3), X(419), 27.5, 33); pon('avCaja', 'inox', caja(56, 24, 1, .3), X(419), 27.5, 4); pon('avCaja', 'inox', caja(56, 1, 29, .3), X(419), 15.4, 18.5); for (const s of [-1, 1]) pon('avCaja', 'inox', caja(1, 24, 29, .3), X(419) + s * 27.6, 27.5, 18.5);
  pon('avTapa', 'vidrio', new T.BoxGeometry(54, .5, 28), X(419), 57.5, 18.5); pon('avTapa', 'vidrio', new T.BoxGeometry(54, 16, .5), X(419), 49.5, 32.5); pon('avTapa', 'alu', caja(54, 2, 2, .3), X(419), 57.6, 32); pon('ala', 'inox', caja(64, 1, 6, .3).rotateX(-.3), X(430), 74, 6);

  /* Vuelta de la película: dos sectores negros y la rueda blanca del péndulo (manual, pág. 89) */
  const sector = (x, y, a0, a1) => { for (const z of [ZF - 7, ZF + 7]) { const f = new T.Shape(); f.moveTo(0, 0); f.absarc(0, 0, 8.9, a0, a1, false); f.closePath(); const g = perfil(f, -.5, .5); pon('vuelta', 'goma', g.tapa, x, y, z); pon('vuelta', 'goma', g.lado, x, y, z); } pon('vuelta', 'acero', eje(1.4, 28), x, y, ZF - 1); nudo('vuelta', x, y, ZF + 9.8, 'negro', 2, (g) => g.rotateX(PI / 2)); };
  sector(X(212), YS - 9, PI * .42, PI * 1.02); sector(X(225), YF + 9, PI * .98, PI * 1.6);
  for (const z of [ZF - 6.4, ZF + 6.4]) pon('vuelta', 'blanco', torno([[1, -.8], [5.2, -.8], [5.4, -.4], [5.4, .4], [5.2, .8], [1, .8]], 48).rotateX(PI / 2), pvc.pendulo, 69.5, z); pon('vuelta', 'acero', eje(1.1, 30), pvc.pendulo, 69.5, ZF - 2); { const a = [pvc.pendulo, 69.5], b = [X(195), 60], l = Math.hypot(b[0] - a[0], b[1] - a[1]); pon('vuelta', 'alu', caja(l + 3, 3, 1.6, .5).rotateZ(Math.atan2(b[1] - a[1], b[0] - a[0])), (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 3.6); pon('vuelta', 'negro', tubo(.9, [b[0] + 1, 62, 5], [X(207), 76, 5])); pon('vuelta', 'acero', tubo(.45, [X(207), 76, 5], [X(212), 82, 5])); }

  /* Llenado: tolva, canal vibrador y caja de cepillado (manual, págs. 91 a 93; forma de la tolva según la foto de la ficha) */
  const HX = X(253); pon('tolva', 'inox', loft([[YS + 42, 3.6, 3.6, .9], [YS + 47, 3.8, 3.8, .9], [YS + 55, 22, 18, .35], [YS + 64, 25, 20.5, .25], [YS + 64.6, 26, 21.5, .25], [YS + 64.6, 24.6, 20, .25], [YS + 55.6, 21.4, 17.4, .35], [YS + 47.4, 3.2, 3.2, .9]]), HX, 0, ZF - 1); pon('tolva', 'acero', caja(20, 2.6, 4, .4), HX, YS + 43, ZF - 9); pon('tolva', 'acero', caja(3, 40, 4, .5), HX - 4, YS + 23, 2); pon('tolva', 'negro', caja(1, 5, 1, .3).rotateZ(.5), HX + 11, YS + 41, ZF - 7); pon('tolva', 'negro', caja(1.2, 3.8, 2.6, .3).rotateZ(-.9), HX + 8.6, YS + 50.4, ZF + 6);
  pon('tolva', 'inox', loft([[YS + 21, 5, 5.4, .2], [YS + 24, 6.4, 6.4, .2], [YS + 34, 7.4, 7, .2], [YS + 41, 4.6, 4.6, .8]]), HX, 0, ZF - 1); pon('tolva', 'inox', caja(13, 3.4, 11, .4).rotateZ(-.16), HX + 9, YS + 22, ZF - 1); pon('tolva', 'vidrio', caja(9, 13, 11, .3).rotateZ(-.5), HX + 15, YS + 15, ZF - 1);
  const C0 = X(238), C1 = X(470), CC = (C0 + C1) / 2, CL = C1 - C0; pon('caja', 'inox', caja(CL, 13, 1.2, .3), CC, YS + 7.6, ZF + 10.4); pon('caja', 'inox', caja(CL, 13, 1.2, .3), CC, YS + 7.6, ZF - 10.4); for (const x of [C0, C1]) pon('caja', 'inox', caja(1.2, 13, 21, .3), x, YS + 7.6, ZF); pon('tapaC', 'humo', caja(CL - 2, .8, 20, .2), CC, YS + 14.4, ZF); pon('caja', 'acero', caja(CL + 8, 1.2, 4, .4), CC, YS - .2, ZF + 13); pon('caja', 'blanco', tubo(.5, [C0 - 4, YS + .8, ZF + 15], [CC, YS + .8, ZF + 15.2], [C1 + 4, YS + .8, ZF + 15]));
  for (const p of [293, 339, 411]) { const x = X(p); pon('motores', 'alu', torno([[0, 0], [5, 0], [5, 2.6], [3.6, 3], [3.6, 8], [2.9, 8.4], [2.9, 12], [3.7, 12.4], [3.7, 25], [3.2, 25.4], [0, 25.4]], 32), x, YS + 14.6, ZF - 2); pon('motores', 'negro', cil(3.8, 3.4, 32, 3.2), x, YS + 41.6, ZF - 2); pon('motores', 'marca', caja(3, 1.5, .5, .1), x, YS + 20.8, ZF + 1.5); pon('motores', 'acero', caja(3.6, 4, 3, .4), x + 4.6, YS + 33, ZF - 1); for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI; pon('motores', 'acero', caja(.3, 11, .8, .1).rotateY(-a), x + Math.cos(a) * 3.9, YS + 33.4, ZF - 2 + Math.sin(a) * 3.9); } nudo('motores', x - 4.4, YS + 16.6, ZF + 3.6, 'negro', .9); }
  pon('motores', 'alu', eje(6, 15, 40), X(450), YS + 23, ZF + 2); pon('motores', 'hapa', eje(6.3, 3.6, 40), X(450), YS + 23, ZF + 11); pon('motores', 'acero', caja(8, 7, 9, .6), X(452), YS + 17, ZF - 3); pon('motores', 'hapa', caja(6, 4, 6, .5), X(450), YS + 31, ZF + 2); for (let i = -3; i < 4; i++) pon('motores', 'acero', new T.TorusGeometry(6.1, .22, 6, 40), X(450), YS + 23, ZF + 2 + i * 1.7);
  for (const p of [293, 339, 411]) { const g = grupo('agita' + p, 'paletas'); g.position.set(X(p), YS + 3, ZF - 1); for (let i = 0; i < 4; i++) { const a = i * PI / 2; pon('agita' + p, 'blanco', caja(4.4, 2.2, .7, .15).translate(4.2, 0, 0).rotateY(a)); } pon('agita' + p, 'acero', cil(1.1, 11), 0, 4, 0); pon('agita' + p, 'acero', cil(4, .8, 32), 0, 1.7, 0); }
  for (const p of [372, 452]) { const k = 'cep' + p; grupo(k, 'paletas').position.set(X(p), YS + 2.8, ZF); pon(k, 'acero', eje(.8, 22)); for (let i = 0; i < 18; i++) { const a = i / 18 * 2 * PI; pon(k, 'blanco', caja(1.9, .24, 17, .08).translate(1.55, 0, 0).rotateZ(a)); } }
  for (const [p, z] of [[290, 11.6], [440, 11.6]]) pon('caja', 'acero', cil(1.4, 4.4, 20).rotateX(1.1), X(p), YS + 10, ZF + z + .6);
  pon('caja', 'acero', caja(5, 3.6, 21, .4), X(586), YS + 4, ZF); for (const z of [-3, 4]) { pon('caja', 'acero', cil(1.5, 5), X(586), YS + 8, ZF + z); pon('caja', 'hapa', tubo(1.5, [X(586), YS + 10, ZF + z], [X(588), YS + 20, ZF + z - 4], [X(602), YS + 18, 5], [X(606), YS + 2, 1])); } pon('caja', 'silicona', caja(2.4, 2.2, 18, .4), X(546), YS + 3, ZF); pon('caja', 'acero', caja(3.6, 6, 4, .4), X(546), YS + 1.6, 6);

  /* Aluminio y rodillos */
  for (const [a, b] of [[842, 345], [829, 372], [816, 345], [801, 372], [790, 322], [856, 306], [748, 306]]) pon('sFoil', 'alu', rodillo(2.2, 23), X(a), Y(b), 12); pon('sFoil', 'alu', rodillo(2.2, 23), X(757), YS + 2.55, 12); for (const [a, b] of [[856, 256], [829, 280], [806, 250], [768, 268], [732, 256]]) pon('sFoil', 'alu', rodillo(2.2, 23), X(a), Y(b), 12); pon('estira', 'hapa', caja(X(866) - X(720), 24, 16, .6), (X(866) + X(720)) / 2, Y(265), -8.4);
  pon('estira', 'oscuro', caja(5, 15, 21, .4), X(744), Y(354), 12.5); pon('estira', 'alu', caja(6.4, 3, 22, .4), X(742), Y(330), 12.5); nudo('estira', X(734), Y(334), 25, 'negro', 1.2); nudo('estira', X(734), Y(376), 25, 'negro', 1.2);
  /* Sellado (manual, pág. 103): marco en U, arandelas arriba, cabezal caliente, plancha de abajo con agua */
  for (const s of [-1, 1]) { const g = perfil(forma([[0, YS + 9.5], [2, YS + 9.5], [2, YS + 31], [0, YS + 31]]), 0, 22); pon('sMarco', 'alu', g.tapa, SELLO + s * 9 - 1, 0, 0); pon('sMarco', 'alu', g.lado, SELLO + s * 9 - 1, 0, 0); } pon('sMarco', 'alu', caja(20, 24, 3, .5), SELLO, YS + 20, 2); pon('sMarco', 'alu', caja(16.4, 3.2, 20, .3), SELLO, YS + 20, ZF - 5);
  for (const [x, z] of [[-4.6, -3.4], [4.6, -3.4], [-4.6, 4], [4.6, 4]]) { const a = SELLO + x, b = ZF + z; muelle('sResortes', a, YS + 14.9, YS + 18.3, b, 3, 4); pon('sResortes', 'inox', cil(.7, 13), a, YS + 20, b); pon('sResortes', 'acero', cil(1.5, .5), a, YS + 22.1, b); pon('sResortes', 'oscuro', cil(1.35, 1.1, 6), a, YS + 23.1, b); pon('sResortes', 'oscuro', cil(1.35, 1.6, 6), a, YS + 24.6, b); }
  for (const [x, z] of [[-5.6, 1], [0, -2], [5.6, 1]]) { pon('sMarco', 'silicona', cil(.75, 9), SELLO + x, YS + 30, ZF - 9 + z); nudo('sMarco', SELLO + x, YS + 35.4, ZF - 9 + z, 'negro', 1.8); }
  const cabz = forma([[-7, 2.3], [7, 2.3], [7, 11], [-7, 11]], [-4, 0, 4].map((x) => [x, 5, .85])); halves('sCal', cabz, 'inox', SELLO, YS); halves('sCal', forma([[-6.3, .15], [6.3, .15], [6.3, 2.3], [-6.3, 2.3]]), 'laton', SELLO, YS); for (const x of [-4, 0, 4]) canal('sCart', 'cartucho', .75, SELLO + x, YS + 5); pon('sCart', 'laton', cil(.9, 3).rotateZ(PI / 2), SELLO + 8.2, YS + 9, ZF - 3); pon('sCart', 'hapa', tubo(.6, [SELLO + 9.4, YS + 9, ZF - 3], [SELLO + 14, YS + 11, ZF - 4], [SELLO + 15, YS + 18, 8], [SELLO + 21, YS + 22, 3])); pon('cuerpo', 'gris', caja(8, 6, 6, .8), SELLO + 24, YS + 22, 3.4);
  pon('sCal', 'alu', caja(15, 3.6, 16, .3), SELLO, YS + 12.9, ZF - 1);
  const hoyos = filas.flatMap((x) => arco(x, -1).map(([a, b]) => [a, b * 1.25])), HZ = ZF;
  halves('sAba', forma([[-6.3, 0], ...hoyos, [6.3, 0], [6.3, -3.8], [-6.3, -3.8]].reverse()), 'laton', SELLO, YS); halves('sAba', forma([[-7, -3.9], [7, -3.9], [7, -7.2], [-7, -7.2]], [-3.6, 0, 3.6].map((x) => [x, -5.5, .8])), 'alu', SELLO, YS);
  for (const x of [-3.6, 0, 3.6]) canal('sAguaB', 'agua', .72, SELLO + x, YS - 5.5); for (const [d, c] of [[-1, 'cian'], [1, 'azul']]) { pon('sAguaB', 'negro', cil(.85, 2.4, 14).rotateZ(PI / 2), SELLO + d * 7.9, YS - 5.5, ZF + 3); pon('sAguaB', c, tubo(.55, [SELLO + d * 9, YS - 5.5, ZF + 3], [SELLO + d * 11, YS - 7, ZF + 3], [SELLO + d * 11.2, YS - 16, ZF], [SELLO + d * 10.4, YS - 24, 1])); }
  pon('sMesaB', 'acero', caja(16, 7.4, 18, .5), SELLO, YS - 11.1, ZF - 1); pon('sMesaB', 'acero', caja(9, 5, 20, .4), SELLO, YS - 11, -4); pon('sMesaB', 'acero', eje(1.5, 3), SELLO, YS - 17.4, -7); pon('sMesaB', 'oscuro', caja(3, 6, 2, .3), SELLO, YS - 15, -9.4); tornillos('sMesaB', [-5, 0, 5].map((x) => [SELLO + x, YS - 11]), ZF + 8.2, .55);
  motriz('sLeva', SELLO, YS - 27);
  /* Enfriamiento y pinzas de arriba (manual, págs. 104 y 105) */
  for (const s of [0, 1]) { const n = s ? 'sFrioB' : 'sFrioA', y = s ? YS - 3.4 : YS + 2.4; pon(n, 'alu', caja(10, 3.4, 17, .3), XFRIO, y, ZF); for (let i = -2; i < 3; i++) { pon(n, 'acero', eje(.5, .4, 14), XFRIO + i * 1.8, y + .2, ZF + 8.6); } pon(n + 'W', 'agua', eje(.42, .5, 14), XFRIO - 4, y - .9, ZF + 8.5); pon(n + 'W', 'agua', eje(.42, .5, 14), XFRIO + 4, y - .9, ZF + 8.5); }
  pon('sFrioA', 'acero', cil(.9, 9), XFRIO, YS + 8.6, ZF - 2); pon('sFrioA', 'alu', caja(6, 4.4, 6, .4), XFRIO, YS + 13, ZF - 2); pon('sFrioA', 'alu', caja(4, 3, 14, .3), XFRIO, YS + 12.6, 6); for (let i = 0; i < 5; i++) pon('sFrioA', 'negro', new T.TorusGeometry(1.5, .18, 6, 24).rotateX(PI / 2), XFRIO, YS + 5.6 + i * 1.1, ZF - 2); pon('sFrioB', 'alu', caja(8, 5, 12, .4), XFRIO, YS - 7.6, 6); grupo('sFrioAW', 'sFrioA'); grupo('sFrioBW', 'sFrioB');
  const X2F = X(868), X2M = X(886), portico = (a, b, x) => { for (const z of [-9.6, 9.6]) pon(b, 'alu', caja(2.8, 9.4, 2, .3), x, YS + .6, ZF + z); pon(b, 'alu', caja(2.8, 2.2, 21, .3), x, YS + 6.2, ZF); pon(a, 'alu', caja(2.4, 2, 16, .3), x, YS + 3.2, ZF); pon(a, 'oscuro', caja(1.9, .7, 14, .15), x, YS + 1.9, ZF); pon(b, 'alu', caja(2.8, 2.4, 21, .3), x, YS - 3.2, ZF); pon(b, 'oscuro', caja(2, .7, 14, .15), x, YS - 1.7, ZF); nudo(b, x, YS - 5.6, ZF + 8.8, 'negro', 1, (g) => g.rotateX(PI)); pon(b, 'cian', tubo(.3, [x, YS + 7.2, ZF + 3], [x + 2, YS + 10, ZF + 1], [x + 3, YS + 9, 5], [x + 3, YS + 7, 1])); };
  portico('sFijaA', 'sFijaB', X2F); portico('sMovA', 'sMovB', X2M); pon('sMovB', 'alu', caja(5, 12, 5, .4), X2M + 2, YS - 9, 6); pon('sAvB', 'alu', caja(24, 5, 8, .4), X(900), YS - 16, 5); pon('sAvB', 'oscuro', caja(20, 1.4, 2, .2), X(900), YS - 13.2, 8); pon('sFijaB', 'alu', caja(3, 4, 12, .3), X2F, YS - 4, 5);

  /* Perforado y troquel (manual, págs. 106 a 109) */
  pon('perf', 'alu', caja(20, 9, 5, .5), XPER, YS + 27, 3); pon('perf', 'negro', caja(4.4, 7, 5, .8), XPER - 9, YS + 27, 7); for (const s of [-1, 1]) pon('perf', 'acero', caja(1.8, 13, 16, .3), XPER + s * 6, YS + 21, 13); pon('perf', 'acero', caja(13.6, 5, 2, .3), XPER, YS + 16.6, 20.6); pon('perf', 'acero', caja(13.6, 1.6, 16, .3), XPER, YS + 14.8, 13); grupo('perfM'); pon('perfM', 'inox', cil(2, 10), XPER, YS + 11, ZF - 3); pon('perfM', 'oscuro', caja(12, 2.4, 17, .3), XPER, YS + 5, ZF); pon('perfM', 'acero', caja(11, 2.2, 15, .3), XPER, YS + 2.9, ZF); pon('perf', 'acero', caja(12, 7, 17, .5), XPER, YS - 6, ZF); pon('perf', 'oscuro', caja(12, 1.6, 17, .3), XPER, YS - 1.7, ZF);
  for (const x of [XPER - 12, XPER + 12]) { pon('perf', 'alu', caja(8, 1.5, 17, .3), x, YS - 1.6, ZF); pon('perf', 'alu', caja(3, 1.4, 17, .2), x, YS + 1.5, ZF); }
  pon('troq', 'alu', caja(24, 13, 5, .5), XT, YS + 30, 3); pon('troq', 'negro', caja(4.4, 7, 5, .8), XT + 10, YS + 30, 7.4); for (const s of [-1, 1]) { pon('troq', 'acero', caja(3, 18, 15, .4), XT + s * 6.6, YS + 20, 13); pon('troq', 'acero', cil(.6, 7), XT + s * 6.6, YS + 31, 17); nudo('troq', XT + s * 6.6, YS + 35, 17, 'negro', 1.2); } pon('troq', 'alu', caja(20, 2.2, 15, .3), XT, YS + 15.4, ZF - 1); pon('troq', 'inox', cil(1.5, 17), XT, YS + 35, ZF - 3); pon('troq', 'acero', cil(1.9, 2), XT, YS + 27, ZF - 3); pon('troq', 'acero', cil(1.9, 2), XT, YS + 43, ZF - 3);
  for (const [s, c] of [[-1, 'azul'], [1, 'azul'], [.4, 'cian']]) pon('troq', c, tubo(.42, [XT + s, YS + 42, ZF - 2], [XT + 4 + s * 2, YS + 40, ZF - 1], [XT + 5 + s, YS + 28, 8], [XT + 8 + s, YS + 24, 1])); pon('troq', 'azul', tubo(.5, [XT + .6, YS + 18, ZF + 3], [XT - .6, YS + 27, ZF + 4], [XT - 4, YS + 33, ZF - 1], [XT - 5, YS + 26, 2]));
  pon('troq', 'oscuro', caja(25, 2.4, 21, .35), XT, YS + 11.6, ZF); grupo('troqM'); pon('troqM', 'acero', cil(3, 7), XT, YS + 9.6, ZF); pon('troqM', 'oscuro', caja(18, 2.2, 15, .3), XT, YS + 5.6, ZF); for (const s of [-1, 1]) pon('troqM', 'acero', caja(5.4, 2.4, 13, .3), XT + s * 3, YS + 3.4, ZF);
  for (const x of [-10.6, 10.6]) for (const z of [-8.6, 8.6]) { pon('troq', 'inox', cil(1, 17), XT + x, YS + 5.4, ZF + z); pon('troq', 'laton', cil(1.55, 3), XT + x, YS + 8.6, ZF + z); pon('troq', 'acero', cil(1.7, 1.2), XT + x, YS + 13.4, ZF + z); } pon('troq', 'acero', caja(25, 2.6, 21, .35), XT, YS - 2.1, ZF); for (const s of [-1, 1]) pon('troq', 'alu', caja(1.8, 11, 20, .3), XT + s * 13.6, YS - 1, ZF); pon('troq', 'alu', caja(29, 2, 20, .3), XT, YS - 5, ZF);
  for (const [a, b] of [[1157, 343], [1138, 378], [1122, 330]]) pon('residuo', 'alu', rodillo(2.6, 23), X(a), Y(b), 12); pon('residuo', 'alu', rodillo(2.6, 23), X(1172), YS + 2.6, 12); pon('residuo', 'acero', caja(12, 2, 1.2, .3).rotateZ(-.3), X(1128), Y(374), 2);

  /* Cintas de salida (manual, págs. 110 a 112) */
  const YC = Y(516), banda = (n, a, b, h) => { pon(n, 'verde', caja(b - a, .8, 17, .3), (a + b) / 2, YC - .4, ZF); for (const z of [-9.4, 9.4]) pon(n, 'alu', caja(b - a + 2, h, 1, .25), (a + b) / 2, YC - h / 2 - .2, ZF + z); for (const x of [a, b]) pon(n, 'acero', eje(1.9, 17), x, YC - 2.3, ZF); };
  const CIN0 = X(1030), CIN1 = X(1288), TR1 = X(1812); { const f = forma([[CIN0 - 2, YC - 1], [CIN1, YC - 1], [CIN1, YC - 9], [CIN0 + 24, YC - 11], [CIN0 - 2, YC - 5]]); for (const z of [ZF - 10, ZF + 9]) { const g = perfil(f, z, z + 1); pon('salida', 'alu', g.tapa); pon('salida', 'alu', g.lado); } } pon('salida', 'verde', caja(CIN1 - CIN0, .8, 17, .3), (CIN0 + CIN1) / 2, YC - .4, ZF); pon('salida', 'negro', eje(2.4, 1.4), X(1182), YC - 5.4, ZF + 10.4); pon('salida', 'acero', eje(1.5, 1.8), X(1182), YC - 5.4, ZF + 10.5); for (const x of [CIN0 + 1, X(1160)]) nudo('salida', x, YC - 1, ZF + 10.8, 'negro', 1.3, (g) => g.rotateX(PI / 2));
  banda('salida', CIN1 + 1.5, TR1, 10.4); for (const p of [1400, 1560, 1720]) { pon('salida', 'alu', caja(2, 1, 20, .2), X(p), YC + 5, ZF); for (const z of [-9.8, 9.8]) pon('salida', 'alu', caja(2, 8, .8, .2), X(p), YC + 1.4, ZF + z); } for (const z of [-7.4, 7.4]) pon('salida', 'acero', caja(X(1770) - X(1370), 2, .5, .1), X(1570), YC + 1.6, ZF + z);
  pon('salida', 'acero', caja(5, 62, 5, .5), X(1735), YC - 41, ZF); pon('salida', 'acero', caja(8, 3, 12, .5), X(1735), YC - 11.6, ZF); pon('salida', 'oscuro', caja(7, 2, 46, .6), X(1735), 1.4, ZF); pon('salida', 'oscuro', caja(32, 1.6, 6, .5), X(1735), 1.2, ZF);
  pon('salida', 'inox', caja(15, 6, 21, .6), X(1322), YC + 3.6, ZF - 2); pon('salida', 'inox', caja(15, 14, 1, .3).rotateX(-.4), X(1322), YC - 3, ZF + 14); pon('salida', 'vidrio', caja(15, 14, .5, .1).rotateX(.3), X(1322), YC - 1, ZF + 20); pon('salida', 'acero', caja(3, 9, 3, .4), X(1410), YC + 9, ZF - 8); pon('salida', 'negro', caja(4, 3.4, 4, .5), X(1410), YC + 13, ZF - 4);

  /* Impresora, pantalla y luces */
  pon('hapa', 'hapa', caja(X(1106) - X(972), 42, 46, 1), (X(1106) + X(972)) / 2, 177, -14); pon('hapa', 'naranja', caja(X(1210) - X(1106), 38, 50, 1), (X(1210) + X(1106)) / 2, 175.5, -12); pon('hapa', 'hapa', caja(27, 21, 2, .6), X(1152), 169, 14); pon('hapa', 'acero', caja(1, 12, 2, .3), X(1115), 169, 15.8); for (let i = 0; i < 9; i++) pon('hapa', 'oscuro', caja(30, .7, .4, .1), X(1030), 160 + i * 1.5, 9); pon('hapa', 'acero', caja(1.6, 9, .6, .3), X(986), 184, 9.2); for (const p of [988, 1040]) pon('hapa', 'alu', rodillo(1.7, 20), X(p), 157.4, 18); pon('hapa', 'hapa', caja(20, 15, 8, .8), X(1186), 165, 20);
  pon('panel', 'alu', caja(42, 37, 5, 1), X(1316), Y(264), 16); pon('panel', 'acero', caja(6, 6, 22, .6), X(1316), Y(264), 4); pon('panel', 'acero', cil(2, 30), X(1316), Y(345), -4); pon('luces', 'oscuro', cil(1.3, 9), X(1262), 176, -8);
  ['#c9302b', '#f0a21a', '#4c9a4f', '#2c5fb0'].forEach((c, i) => { M['luz' + i] = new T.MeshStandardMaterial({ color: c, roughness: .25, emissive: c, emissiveIntensity: i === 2 ? .8 : .12, envMap: M.inox.envMap }); pon('luces', 'luz' + i, cil(2, 4, 24), X(1262), 199 - i * 4.7, -8); pon('luces', 'negro', cil(2.05, .6, 24), X(1262), 196.7 - i * 4.7, -8); });

  const decal = (n, w, h, x, y, z, f) => { const m = letrero(w, h, 16, f); m.position.set(x, y, z); grupo(n).add(m); return m; };
  decal('panel', 36, 31, X(1316), Y(264), 18.62, (g, w, h) => { g.fillStyle = '#1e4e9e'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = '700 2px sans-serif'; g.fillText('Uhlmann', 2.4, 2.9); g.fillStyle = '#d9e6ea'; g.fillRect(2, 4, w - 4, 20); g.fillStyle = '#8fb4c6'; g.fillRect(3, 5, w - 6, 2.4); g.fillStyle = '#4c9a4f'; for (let i = 0; i < 4; i++) g.fillRect(4 + i * 7.4, 9, 5.6, 6); g.fillStyle = '#7c8c92'; for (let i = 0; i < 4; i++) g.fillRect(4 + i * 7.4, 17, 5.6, 1.2); ['#222', '#fff', '#8fc3e0'].forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.arc(5 + i * 4, 27.4, 1.3, 0, 7); g.fill(); }); g.fillStyle = '#f0b400'; g.fillRect(w - 8, 24.6, 8, 6.4); g.fillStyle = '#c9302b'; g.beginPath(); g.arc(w - 4, 27.8, 2.2, 0, 7); g.fill(); });
  decal('sCalF', 7, 5, SELLO, YS + 6.6, ZB + .06, (g, w, h) => { g.fillStyle = '#f2c811'; g.fillRect(0, 0, w, h); g.strokeStyle = '#222'; g.lineWidth = .16; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(1 + i * .5, 4.3 - i * .35); g.bezierCurveTo(3, 3.3 - i * .35, 4, 5 - i * .35, 6 - i * .5, 4.1 - i * .35); g.stroke(); } g.font = '700 1.1px sans-serif'; g.fillStyle = '#222'; g.textAlign = 'center'; g.fillText('CALIENTE', w / 2, 1.6); });
  decal('placa', 42, 7, X(806), Y(560), .14, (g) => { g.fillStyle = '#1a74ad'; g.fillRect(1, 2.6, 3, 3); g.fillRect(5, 2.6, 3, 3); g.save(); g.translate(10.4, 3); g.rotate(PI / 4); g.fillStyle = '#20282b'; g.fillRect(-1.5, -1.5, 3, 3); g.restore(); g.fillStyle = '#1a74ad'; g.fillRect(13, 2.6, 3, 3); g.font = '700 5px sans-serif'; g.fillText('Uhlmann', 18, 5.8); });
  decal('puertas', 26, 9, X(1088), 46, 43.9, (g) => { g.fillStyle = '#1a74ad'; g.font = '700 8px sans-serif'; g.fillText('B 1240', 0, 7); });
  decal('hapa', 28, 8, X(1156), 186.6, 13.1, (g) => { g.fillStyle = '#2b3133'; g.font = 'italic 700 5.4px sans-serif'; g.fillText('easyFLEX', .6, 6, 26.6); });

  for (const n in lotes) for (const k in lotes[n]) { const m = new T.Mesh(mergeGeometries(lotes[n][k]), M[k]); m.userData.mat = M[k]; const v = M[k].transparent; m.castShadow = !v; m.receiveShadow = !v; if (v) m.renderOrder = 5; grupo(n).add(m); } for (const n in lotes) delete lotes[n];
  esc.traverse((m) => { if (m.isMesh) m.userData.mat ??= m.material; });
  /* Piso: solo recibe la sombra */
  const piso = new T.Mesh(new T.PlaneGeometry(1400, 800), new T.ShadowMaterial({ opacity: .2 })); piso.rotation.x = -PI / 2; piso.receiveShadow = true; esc.add(piso);

  /* ───── Película, alvéolos, producto y blísteres ───── */
  const z0 = ZF - ANCHO / 2, z1 = ZF + ANCHO / 2, iDe = (s, c = pvc) => Math.round(s / c.L * (c.q.length - 1)), sA = pvc.busca(X(1005), YF), sB = pvc.busca(X(300), YF), sE = sTroquel + 7;
  const tira = (a, b, c = pvc) => c.q.slice(iDe(a, c), iDe(b, c) + 1); const peli = grupo('peli'); peli.add(cinta(tira(0, sA), z0, z1, M.pvcF), cinta(tira(sB, sE), z0, z1, M.pvcF)); for (const [a, b] of [[z0, z0 + .7], [z1 - .7, z1], [ZF - .3, ZF + .3]]) peli.add(cinta(tira(sE, pvc.L), a, b, M.foil));
  const sello0 = foil.busca(SELLO - 7, YS + .35), FOIL1 = sE + 0; grupo('foilM').add(cinta(tira(0, sello0, foil), z0 + .2, z1 - .2, M.foil));
  // Las partes que se deforman: PVC de abajo y aluminio ya puesto. Cuadros sueltos para poder abrir un roto.
  const suelta = (xa, xb, n, mat, col) => { const g = new T.BufferGeometry(), p = new Float32Array(n * 18), N = new Float32Array(n * 18).fill(0); for (let i = 1; i < N.length; i += 3) N[i] = 1; g.setAttribute('position', new T.BufferAttribute(p, 3).setUsage(T.DynamicDrawUsage)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); if (col) g.setAttribute('color', new T.BufferAttribute(new Float32Array(n * 18).fill(1), 3)); const m = new T.Mesh(g, mat); m.frustumCulled = false; m.renderOrder = 3; m.userData.mat = mat; return { m, pinta(y, roto, color) { const C = col && g.attributes.color.array; for (let i = 0; i < n; i++) { const a = mezcla(xa, xb, i / n), b = mezcla(xa, xb, (i + 1) / n), ro = roto && a < roto[0] && b > roto[1], ya = y(a), yb = ro ? ya : y(b), bb = ro ? a : b, o = i * 18; p.set([a, ya, z0, a, ya, z1, bb, yb, z0, a, ya, z1, bb, yb, z1, bb, yb, z0], o); const l = Math.hypot(b - a, yb - ya) || 1, nx = -(yb - ya) / l, ny = (b - a) / l; for (let k = 0; k < 6; k++) { N[o + k * 3] = nx; N[o + k * 3 + 1] = ny; } if (C) { const h = color((a + b) / 2), q = [mezcla(.42, .92, h), mezcla(.68, .36, h), mezcla(.82, .14, h)]; for (let k = 0; k < 6; k++) C.set(q, o + k * 3); } } g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true; if (C) g.attributes.color.needsUpdate = true; } }; };
  const bajo = suelta(X(1005), X(300), 300, M.pvc, 1), alu = suelta(SELLO - 7, XT + 7, 150, M.foil); grupo('peli').add(bajo.m); grupo('foilM').add(alu.m); alu.m.castShadow = true;
  // Alvéolo ovalado de ejemplo; adentro, una cápsula.
  const domo = (() => { const g = new T.SphereGeometry(1, 14, 4, 0, 2 * PI, 0, PI / 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); p.setXYZ(i, x * MED, y ** .7 * ALTO, z * MED + Math.sign(Math.abs(z) < 1e-6 ? 0 : z) * .5); } g.computeVertexNormals(); return g; })();
  const K = Math.ceil((sTroquel - sMolde) / P) + 1, NA = K * NX * NZ, alv = new T.InstancedMesh(domo, M.alveolo, NA); alv.frustumCulled = false; alv.renderOrder = 4; alv.instanceColor = new T.InstancedBufferAttribute(new Float32Array(NA * 3).fill(1), 3); peli.add(alv);
  const caps = (() => { const a = limpia(new T.CapsuleGeometry(.46, 1.1, 2, 8).rotateX(PI / 2)), b = limpia(torno([[.48, .1], [.48, .62], [.34, .9], [0, 1.06]], 8).rotateX(PI / 2)); return [a, b]; })(), prod = caps.map((g, i) => { const m = new T.InstancedMesh(g, i ? M.producto2 : M.producto, NA); m.frustumCulled = false; peli.add(m); return m; });
  const NT = 40, tarj = (() => { const g = caja(5.5, .12, 13.4, .04), a = new T.InstancedMesh(g, M.foil, NT), d = new T.InstancedMesh(mergeGeometries([-1, 0, 1].flatMap((j) => [-1, 1].map((i) => limpia(domo.clone()).translate(i * 1.5, .05, j * PZ)))), new T.MeshStandardMaterial({ ...{}, color: '#9cc4da', roughness: .12, transparent: true, opacity: .75, envMap: M.inox.envMap }), NT); a.castShadow = true; a.frustumCulled = d.frustumCulled = false; grupo('tarjetas').add(a, d); return [a, d]; })();
  /* Señales: rojo = falla; azul = aire o agua */
  const NE = 60, senal = new T.InstancedMesh(new T.CapsuleGeometry(.13, .8, 3, 8), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .95 }), NE); senal.frustumCulled = false; senal.instanceColor = new T.InstancedBufferAttribute(new Float32Array(NE * 3).fill(1), 3); senal.renderOrder = 8; esc.add(senal);
  const ROJO = new T.Color('#d22a1c'), AZUL = new T.Color('#1f86c9'), CLARO = new T.Color('#8fc0dc'), BLANCO = new T.Color('#ffffff'), TIBIO = new T.Color('#e8915a');

  /* ───── Movimiento ───── */
  let foco = '', falla = '', t0 = quieto ? .47 : 0, paro = quieto, sucio = 2; const mx = new T.Matrix4(), qt = new T.Quaternion(), v1 = new T.Vector3(), v2 = new T.Vector3(), eu = new T.Euler(), CERO = new T.Matrix4().makeScale(0, 0, 0);
  const pos = (m, i, x, y, z, rz, sx = 1, sy = 1, sz = 1) => m.setMatrixAt(i, mx.compose(v1.set(x, y, z), qt.setFromEuler(eu.set(0, 0, rz)), v2.set(sx, sy, sz)));
  function pinta(t) {
    const ciclo = Math.floor(t), f = t - ciclo; // 0–.10 cierra · .14–.34 sopla · .50–.60 abre · .63–.88 avanza · .90–1 las pinzas vuelven
    const cerrado = suave(0, .1, f) * (1 - suave(.5, .6, f)), sopla = suave(.14, .32, f), av = suave(.63, .88, f), dx = av * P, regreso = suave(.9, 1, f), agarra = suave(.56, .62, f) * (1 - suave(.88, .9, f)), fija = 1 - agarra, carro = f > .9 ? P * (1 - regreso) : dx;
    const tarde = falla === 'estira' ? 1 - suave(.58, .72, f) : 0, pegado = falla === 'pega' ? suave(.5, .6, f) * (1 - suave(.66, .8, f)) : 0, tunel = Math.max(cerrado, f > .4 ? tarde : 0);
    G.tArriba.position.y = -tunel * 2; G.tAbajo.position.y = tunel * 2;
    const golpe = (q, c) => falla === q && !paro ? Math.sin(t * 190) * .16 * (f < .2 || (f > c && f < c + .12) ? 1 : .15) : 0;
    G.mesa.position.set(golpe('ruido', .5), cerrado * 1.15 - (1 - cerrado) * .9, 0); G.pre.position.y = G.preF.position.y = suave(.1, .16, f) * (1 - suave(.3, .4, f)) * .75;
    const giroL = (n, c) => { G[n + 'Giro'].rotation.z = PI / 2 + (f < .5 ? c * PI / 2 : PI - c * PI / 2) + PI; }; giroL('leva', cerrado);
    G.giro.rotation.z = (ciclo * P + dx) / 16; G.pendulo.rotation.z = Math.sin(av * PI) * .1;
    G.fijaA.position.y = -fija * .55; G.fijaB.position.y = fija * 1.05 - .0; G.carro.position.x = -carro; G.movA.position.y = -agarra * .55; G.movB.position.y = agarra * 1.05;
    // Sellado
    const sc = suave(0, .1, f) * (1 - suave(.46, .56, f)); G.sMesa.position.set(golpe('sRuido', .46), (1 - sc) * -1.9, 0); G.sCab.position.y = sc * .12; G.sCab.rotation.z = 0; if (falla === 'floja') { const a = .035 + (paro ? 0 : Math.sin(t * 40) * .008); G.sCab.rotation.z = a; G.sCab.position.set((YS + 12) * Math.sin(a), SELLO * -Math.sin(a) + .2, 0); } else G.sCab.position.x = 0;
    giroL('sLeva', sc); G.sGiro.rotation.z = (ciclo * P + dx) / 12; G.rGiro.rotation.z = (ciclo * P + dx) / 13; G.sFrioA.position.y = -sc * .9; G.sFijaA.position.y = -fija * 1.1; G.sCarro.position.x = carro; G.sMovA.position.y = -agarra * 1.1; const tq = suave(0, .12, f) * (1 - suave(.2, .34, f)); G.troqM.position.y = -tq * 2; G.perfM.position.y = -tq * 1.5;
    for (const p of [293, 339, 411]) G['agita' + p].rotation.y = t * 9; for (const p of [372, 452]) G['cep' + p].rotation.z = -t * 14;

    // PVC de abajo: se levanta con la mesa y se deforma según la falla.
    const tirado = falla === 'pegaMolde' ? suave(.5, .6, f) * (1 - suave(.64, .78, f)) * 1.15 : 0, lev = Math.max(cerrado * 1.15, tirado), ro = falla === 'parte' ? [MOLDE + 10.5, MOLDE + 9.7 - av * 3.4] : null;
    const altura = (x) => { const d = Math.abs(x - MOLDE); let y = YF + lev * (1 - suave(6.6, 10, d)); if (pegado && x > T0 && x < T1) y += Math.sin((x - T0) / TL * PI) * 2.2 * pegado; if (falla === 'estira') y -= Math.max(0, 1 - Math.abs(x - MOLDE - 9.2) / 3) * (1 + av) * .9; if (falla === 'pliegue') y += Math.max(0, 1 - Math.abs(x - MOLDE - 9) / .9) * 2.2; if (ro) { const q = Math.min(Math.abs(x - ro[0]), Math.abs(x - ro[1])); y += (x > MOLDE + 10 ? -1 : 1) * Math.max(0, 1 - q / 3) * 1.1; } return y; };
    const ent = suave(.06, .4, f), calor = (x) => { if (['pega', 'pliegue', 'parte', 'estira'].includes(falla) && f > .9) return 0; const u = x + dx; if (x > MOLDE - 6.4 && x < MOLDE + 6.4 && f < .6) return 1 - sopla; return u > T0 - 7 && u < T1 ? (u < T0 + 5 ? 1 : u < T0 + 17 ? .55 + .45 * ent : ent * .6) : x > MOLDE + 6.4 && x < T0 + 1 ? .9 : 0; };
    bajo.pinta(altura, ro, (x) => lim(calor(x)));
    const roto = (c, i, j) => falla === 'todos' ? .42 : falla === 'mismo' ? (i === 2 && j === 1 ? .3 : 1) : falla === 'azar' ? (azar(c * 12 + i * 3 + j) > .68 ? .32 : 1) : falla === 'fuga' ? .55 : 1;
    const pegaS = falla === 'sPega' ? suave(.46, .56, f) * (1 - suave(.68, .8, f)) : 0; let n = 0, e = 0; const fuga = (x, y, z, a, c = ROJO, l = 1) => { if (e >= NE) return; pos(senal, e, x, y, z, a, 1, l, 1); senal.setColorAt(e++, c); };
    for (let g = 0; g < K; g++) for (let i = 0; i < NX; i++) for (let j = 0; j < NZ; j++, n++) {
      const s = sMolde + g * P + dx + (i - 1.5) * PX, h = roto(ciclo - g, i, j) * (g ? 1 : sopla); const cx = j === 2 && (foco === 'sello' ? Math.abs(s - sSello) : foco === 'formado' || foco === 'salida' ? Math.abs(s - sMolde) : 9) < 6.3; if (cx || s > sTroquel + 6 + 1e-3 || h < .03 || (g === K - 1 && s > sTroquel + 6)) { alv.setMatrixAt(n, CERO); prod.forEach((m) => m.setMatrixAt(n, CERO)); continue; }
      let [x, y, a] = pvc.en(s); const z = ZF + (j - 1) * PZ, abajo = s < sB; if (abajo) y = altura(x) + .02; const enSello = Math.abs(x - SELLO) < 6.2 && y > 90; if (enSello) y -= pegaS * .9;
      const r = a + PI; pos(alv, n, x, y, z, r, 1, h, 1); alv.setColorAt(n, h < .75 && h / (g ? 1 : Math.max(.01, sopla)) < .75 ? ROJO : g === 0 && f < .6 ? TIBIO : CLARO);
      const lleno = s > sB && y > 90 && x > X(300) + (azar(n) * 20); if (lleno) for (const m of prod) pos(m, n, x + Math.sin(r) * -.46 * -1 * 0, y - .47, z, 0); else prod.forEach((m) => m.setMatrixAt(n, CERO));
      if (y > 90 && x > SELLO - 6.3 && x < XFRIO + 7 && (x > SELLO + 6.2 || f > .3)) { if (falla === 'filtra' || (falla === 'floja' && i === 3)) { if (j === 1 || j === 2) fuga(x + .7, YS + 1.2 + ((t * 9 + i) % 1) * .8, z + .8, -.4); } if (falla === 'perfora' && i === 1 && j === 1) for (const q of [-.5, .5]) fuga(x, YS + .5, z, q * PI / 2 + PI / 4, ROJO, 1.6); } }
    alv.instanceMatrix.needsUpdate = alv.instanceColor.needsUpdate = true; prod.forEach((m) => { m.instanceMatrix.needsUpdate = true; });
    const ar = falla === 'arruga'; alu.pinta((x) => YS + .36 - (Math.abs(x - SELLO) < 6.4 ? pegaS * .9 : 0) + (ar ? Math.max(0, 1 - Math.abs((((x - dx) % 5) + 5) % 5 - 2.5) / .7) * .8 : 0));
    // Blísteres: caen del troquel a la cinta y avanzan un paso.
    for (let k = 0; k < NT; k++) { const g = Math.floor(k / 2), lado = k % 2 ? 3 : -3, cae = g === 0 ? suave(.1, .24, f) : 1, x = XT + lado + g * P + (g === 0 ? dx : dx), y = mezcla(YS, YC + .1, cae); const ver = (g > 0 || f > .1) && x < TR1 - 3; for (const [q, m] of tarj.entries()) if (ver) pos(m, k, x, y + (q ? .06 : 0), ZF, 0); else m.setMatrixAt(k, CERO); } tarj.forEach((m) => { m.instanceMatrix.needsUpdate = true; });

    // Señales de la falla
    if (sopla > 0 && f < .46) for (const x of filas) { const k = (t * 14) % 1; fuga(MOLDE + x + .0, YF - 4.4 + k * 2.6 + cerrado * 1.15, ZF + .5, 0, AZUL, falla === 'todos' ? .5 : 1); }
    if (falla === 'fuga' && f > .12 && f < .5) for (const k of [0, .33, .66]) { const q = (t * 9 + k) % 1; for (const d of [-1, 1]) for (const b of [-.5, .6]) fuga(MOLDE + d * (7 + q * 3.4), YF + 1.15 + b * (1 + q * 2), ZF + 2, d * (PI / 2 - b * .4)); }
    if (falla === 'agua') for (const k of [0, .25, .5, .75]) { const q = (t * 2.5 + k) % 1; fuga(MOLDE + 6.9, YF + 4.6 - q * q * 26, ZF + 6, 0, AZUL, .7); }
    const ondas = (x, y, c, l) => { for (const k of [0, 1, 2]) { const q = f < .25 ? f * 4 : f > c && f < c + .25 ? (f - c) * 4 : 1; if (q < 1) for (const a of [-.5, 0, .5]) fuga(x + Math.cos(a) * (2 + k * 1.7 + q * 2), y + Math.sin(a) * (2 + k * 1.7 + q * 2), ZF + 7, a, ROJO, 1 + k * .35); } };
    if (falla === 'ruido') ondas(MOLDE + 7, YF - 9, .5); if (falla === 'sRuido') ondas(SELLO + 7.4, YS - 8, .46);
    if (falla === 'calor') for (const x of [-4.4, 0, 4.4]) for (const k of [0, .5]) { const q = (t * 4 + k) % 1; fuga(SELLO + x + Math.sin(q * 9) * .5, YS + 2.8 + q * 6, ZF + .6, Math.cos(q * 9) * .5, ROJO, 1.2 - q * .6); }
    senal.count = e; senal.instanceMatrix.needsUpdate = senal.instanceColor.needsUpdate = true;
  }

  /* ───── Qué se señala y qué se quita ───── */
  const MIRA = { rollo: ['giro', 'pendulo'], juntas: ['juntas'], tunel: ['tArriba', 'tAbajo'], indicador: ['indicador'], guias: ['guias', 'guiasC'], molde: ['mArr', 'mAba', 'mArrF', 'mAbaF'], moldeArriba: ['mArr', 'mArrF'], moldeAbajo: ['mAba', 'mAbaF'], agua: ['aguaArr', 'aguaAba', 'aguaArrF', 'aguaAbaF', 'aguaSal'], aire: ['aire'], pre: ['pre', 'preF', 'preC'], resortes: ['resortes'], leva: ['levaGiro'], avance: ['fijaA', 'fijaB', 'movA', 'movB'],
    sFoil: ['sGiro', 'foilM'], sPvc: [], sCalor: ['sCal', 'sCalF'], sPlanchas: ['sCal', 'sAba', 'sCalF', 'sAbaF'], sAbajo: ['sAba', 'sAbaF'], sResortes: ['sResortes'], sAgua: ['sAguaB', 'sAguaBF', 'sFrioAW', 'sFrioBW'], sLeva: ['sLevaGiro'], sFrio: ['sFrioA', 'sFrioB'], sAvance: ['sFijaA', 'sFijaB', 'sMovA', 'sMovB'], vuelta: ['vuelta'], llenado: ['caja'], tolva: ['tolva'], impresora: [], troquel: ['troqM'], perfora: ['perfM'], residuo: ['residuo', 'rGiro'], salida: ['tarjetas'], panel: [] };
  // Dónde cae el nombre, en el espacio
  const ANCLA = { rollo: [X(1122), Y(682) + 16, ZF + 7], tunel: [TC, YF + 12, ZF + 6], indicador: [TC, 31, ZF + 8], guias: [MOLDE + 8.6, YF - 8, 7], molde: [MOLDE, arr + 6, ZF], moldeArriba: [MOLDE, arr + 6, ZF], moldeAbajo: [MOLDE + 4, YF - 5.8, ZF], agua: [MOLDE + 3, arr + 4.4, ZF + 1], aire: [MOLDE - 9, YF - 5, ZF + 4], pre: [MOLDE + 1.5, YF - 2, ZF], resortes: [MOLDE + 5.4, YF - 9, ZF + 7], leva: [MOLDE, 33, -11], avance: [X(487), YF + 7, ZF + 6], sFoil: [X(902), Y(388) + 12, ZF + 7], sPvc: [SELLO - 9, YS, ZF + 7], sCalor: [SELLO, YS + 9.4, ZF], sPlanchas: [SELLO + 4, YS + 1.2, ZF], sAbajo: [SELLO + 4, YS - 2.6, ZF], sResortes: [SELLO + 4.6, YS + 18.4, ZF + 4], sAgua: [SELLO + 3.6, YS - 5.4, ZF + 8], sLeva: [SELLO, YS - 19, -11], sFrio: [XFRIO, YS + 4, ZF + 8], sAvance: [X(877), YS + 7.4, ZF + 9], vuelta: [pvc.pendulo, 75, ZF + 7], llenado: [X(360), YS + 14, ZF + 11], tolva: [HX, YS + 64, ZF + 14], impresora: [X(1152), 196, 12], troquel: [XT, YS + 7, ZF + 8], perfora: [XPER, YS + 6, ZF + 8], residuo: [X(1035), Y(351) + 13, ZF + 8], salida: [X(1480), YC + 1, ZF + 7], panel: [X(1316), Y(264) + 18, 18] };
  let pieza = '', destino = null; const salida = { p: new T.Vector3(), q: new T.Vector3() };
  function arregla() {
    const adentro = ['formado', 'salida'].includes(foco), sAden = foco === 'sello', lejos = foco.startsWith('maquina'), ver = (n, v) => { if (G[n]) G[n].visible = v; };
    ver('puertas', lejos); for (const n of ['mArrF', 'mAbaF', 'preF', 'aguaArrF', 'aguaAbaF']) ver(n, !adentro); for (const n of ['sCalF', 'sAbaF', 'sCartF', 'sAguaBF']) ver(n, !sAden); ver('avTapa', foco !== 'avance'); ver('avCaja', true);
    esc.traverse((m) => { if (m.isMesh && m.userData.mat) m.material = m.userData.mat; }); const pinte = (n, mat) => G[n]?.children.forEach((m) => { if (m.isMesh && m.userData.mat !== M.corte) m.material = mat; });
    for (const n of MIRA[pieza] || []) pinte(n, M.ambar); if (['molde', 'moldeArriba', 'moldeAbajo', 'sPlanchas', 'sAbajo', 'sCalor'].includes(pieza)) for (const n of MIRA[pieza]) G[n].children.forEach((m) => { if (m.userData.mat === M.corte) m.material = M.ambarC; });
    if (foco === 'llenado') { pinte('caja', M.fantasma); if (pieza === 'llenado') for (const p of ['agita293', 'agita339', 'agita411', 'cep372', 'cep452']) pinte(p, M.ambar); }
    if (foco === 'avance') pinte('avCaja', M.fantasma); G.placa.children[1].visible = !/eva$/.test(pieza); if (/eva$/.test(pieza)) { G.placa.children[0].material = M.fantasma; pinte('cuerpo', M.fantasma); for (const n of ['mesaB', 'sMesaB', 'guias', 'guiasC']) pinte(n, M.fantasma); } if (pieza === 'sPvc') peli.children.forEach((m) => { if (m.material === M.pvcF) m.material = M.ambarT; });
    marca.hidden = !pieza || !ANCLA[pieza]; marca.textContent = NOMBRES[pieza] || '';
  }
  /* ───── Cámara: busca la distancia para que la zona quepa entera ───── */
  let ancho = 0, alto = 0; function calcula(nombre) {
    const [c, s, az, el] = VISTAS[nombre], a = az * PI / 180, b = el * PI / 180, dir = new T.Vector3(Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)), cen = new T.Vector3(...c), der = new T.Vector3(Math.cos(a), 0, -Math.sin(a)), arr2 = dir.clone().cross(der), tv = Math.tan(cam.fov * PI / 360), th = tv * cam.aspect; let d = 0;
    for (const x of [-.5, .5]) for (const y of [-.5, .5]) for (const z of [-.5, .5]) { const v = new T.Vector3(x * s[0], y * s[1], z * s[2]), q = v.dot(dir); d = Math.max(d, q + Math.abs(v.dot(der)) / th, q + Math.abs(v.dot(arr2)) / tv); }
    return { p: cen.clone().addScaledVector(dir, d * 1.06), q: cen };
  }
  function vuela(ya) { if (!ancho) return; destino = calcula(foco || 'maquina'); const [, s] = VISTAS[foco || 'maquina'], g = Math.max(s[0], s[1]) * .72 + 26, c = destino.q; sol.position.set(c.x - g * .5, c.y + g * 1.5, c.z + g * 1.25); sol.target.position.copy(c); Object.assign(sol.shadow.camera, { left: -g, right: g, top: g, bottom: -g, near: 1, far: g * 5 }); sol.shadow.camera.updateProjectionMatrix(); salida.p.copy(cam.position).sub(mando.target); salida.q.copy(mando.target); destino.t = ya || quieto ? 1 : 0; if (destino.t) { cam.position.copy(destino.p); mando.target.copy(destino.q); destino = null; } mando.minDistance = 20; mando.maxDistance = 1600; sucio = 2; }
  mando.addEventListener('start', () => { destino = null; }); mando.addEventListener('change', () => { sucio = 2; });
  const mide = () => { const r = caja3.getBoundingClientRect(); if (!r.width || !r.height || (r.width === ancho && r.height === alto)) return; const primera = !ancho; ancho = r.width; alto = r.height; ren.setPixelRatio(Math.min(2, devicePixelRatio || 1) * baja); ren.setSize(ancho, alto, false); cam.aspect = ancho / alto; cam.updateProjectionMatrix(); vuela(true); if (primera) lienzo.classList.add('lista'); };
  let baja = 1, lentos = 0, antes = 0; new ResizeObserver(mide).observe(caja3);
  lienzo.addEventListener('webglcontextlost', (e) => { e.preventDefault(); caja3.dispatchEvent(new CustomEvent('sin3d')); });
  const er = new T.Vector3(), esA = new T.Spherical(), esB = new T.Spherical();
  function cuadro(ms) {
    requestAnimationFrame(cuadro); const cru = ms - antes, dt = Math.min(60, cru); antes = ms; if (document.hidden || !ancho || caja3.hidden) return;
    if (!paro) { t0 += dt / GIRO; sucio = Math.max(sucio, 1); }
    if (destino) { destino.t = Math.min(1, destino.t + dt / 1100); const k = destino.t < .5 ? 4 * destino.t ** 3 : 1 - (-2 * destino.t + 2) ** 3 / 2; // gira alrededor de la máquina en vez de atravesarla
      esA.setFromVector3(salida.p); esB.setFromVector3(er.copy(destino.p).sub(destino.q)); mando.target.lerpVectors(salida.q, destino.q, k); let g = esB.theta - esA.theta; g -= Math.round(g / 2 / PI) * 2 * PI; cam.position.setFromSphericalCoords(Math.exp(mezcla(Math.log(esA.radius || 1), Math.log(esB.radius), k)), mezcla(esA.phi, esB.phi, k), esA.theta + g * k).add(mando.target); if (destino.t >= 1) destino = null; sucio = 2; cam.lookAt(mando.target); } else mando.update();
    if (!sucio) return; sucio--; const d = cam.position.distanceTo(mando.target); cam.near = Math.max(4, d * .25); cam.far = d * 4 + 400; cam.updateProjectionMatrix();
    pinta(t0); ren.render(esc, cam);
    if (!marca.hidden) { er.set(...ANCLA[pieza]).project(cam); const x = (er.x + 1) / 2 * ancho, y = (1 - er.y) / 2 * alto, w = marca.offsetWidth / 2 + 8, fuera = x < 0 || x > ancho || y < 0 || y > alto; marca.style.opacity = fuera ? 0 : 1; const cx = Math.min(ancho - w, Math.max(w, x)); marca.style.transform = `translate(${cx.toFixed(1)}px,${Math.max(44, y).toFixed(1)}px) translate(-50%,-100%)`; marca.style.setProperty('--p', `${(x - cx).toFixed(1)}px`); }
    // Si el celular no alcanza, primero baja la nitidez y después las sombras.
    if (!destino && cru > 42 && cru < 400) lentos++; else if (lentos) lentos -= .25; if (lentos > 24) { lentos = 0; if (baja > .55) { baja -= .22; ren.setPixelRatio(Math.min(2, devicePixelRatio || 1) * baja); ren.setSize(ancho, alto, false); } else if (sol.castShadow) sol.castShadow = false; }
  }
  // Prepara de una vez los materiales que aparecen después, para que ningún paso se quede en blanco.
  { const g = new T.Group(); for (const k of ['ambar', 'ambarC', 'ambarT', 'fantasma']) { const m = new T.Mesh(new T.BoxGeometry(1, 1, 1), M[k]); m.receiveShadow = true; g.add(m, new T.InstancedMesh(m.geometry, M[k], 1)); } esc.add(g); ren.compile(esc, cam); esc.remove(g); }
  foco = 'maquina'; arregla(); pinta(t0); mide(); requestAnimationFrame(cuadro);
  return {
    muestra(p) { const f = p.inicio ? (p.inicio === 's' ? 'maquinaS' : 'maquina') : VISTAS[p.foco] ? p.foco : 'todo', cambia = f !== foco; foco = f; falla = p.falla || ''; pieza = p.pieza || ''; arregla(); caja3.parentNode.classList.toggle('lejos', f.startsWith('maquina')); if (cambia || ancho) vuela(false); sucio = 2; },
    para(v) { paro = v; sucio = 2; }, parado: () => paro, mira: { G, esc, cam, ren, M, VISTAS, MIRA, ANCLA, pvc, pon: (t) => { t0 = t; sucio = 2; }, mando }
  };
}
