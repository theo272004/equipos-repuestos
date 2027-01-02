// Motor 3D de las guías: materiales de estudio, formas, cámara, letreros y cuadro a cuadro. Lo usa manuales/integra320/guia/.
// (Las formas y los materiales salen del motor de la Blister 3.) Unidades: centímetros.
import * as T from 'three';
import { OrbitControls } from 'orbit';
import { mergeGeometries, toCreasedNormals } from 'utils';
import { crearSombra } from './sombra.js?v=1';
export { T, mergeGeometries, toCreasedNormals };

export const PI = Math.PI;
export const lim = (x) => Math.min(1, Math.max(0, x)), suave = (a, b, x) => { const k = lim((x - a) / (b - a)); return k * k * (3 - 2 * k); }, mezcla = (a, b, k) => a + (b - a) * k;
export const azar = (n) => { const v = Math.sin(n * 91.7) * 43758.5; return v - Math.floor(v); };
export const quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ───── Materiales ───── */
function huella(mat, raya, mancha) {
  mat.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 hP;varying vec3 hN;').replace('#include <begin_vertex>', '#include <begin_vertex>\nhP=position;hN=normal;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 hP;varying vec3 hN;
float hz(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float rz(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(hz(i),hz(i+vec3(1,0,0)),f.x),mix(hz(i+vec3(0,1,0)),hz(i+vec3(1,1,0)),f.x),f.y),mix(mix(hz(i+vec3(0,0,1)),hz(i+vec3(1,0,1)),f.x),mix(hz(i+vec3(0,1,1)),hz(i+vec3(1,1,1)),f.x),f.y),f.z);}`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
{ float lejos=clamp(1.-length(fwidth(hP))*3.,0.,1.); vec3 a=abs(hN); vec3 q=a.y>.7?hP*vec3(.25,1.,9.):hP*vec3(.25,9.,a.x>.7?.25:1.);
  float r=(rz(q)*.6+rz(q*2.7)*.4-.5)*lejos, w=rz(hP*vec3(.16,.05,.16))*.6+rz(hP*vec3(.6,.25,.6))*.25+rz(hP*2.3)*.15-.5;
  roughnessFactor=clamp(roughnessFactor+r*${(raya * .5).toFixed(3)}+w*${(mancha * .55).toFixed(3)},.08,1.);
  diffuseColor.rgb*=1.+r*${(raya * .34).toFixed(3)}+w*${(mancha * .5).toFixed(3)}; }`);
  };
  mat.customProgramCacheKey = () => 'huella' + raya + '_' + mancha;
}
export const M = {};
export function materiales(ren) {
  // Nave clara con ventanales, lámparas largas y zonas oscuras: el acero se ve de verdad porque tiene qué reflejar.
  const s = new T.Scene(), b = new T.BoxGeometry(1, 1, 1), luz = (c, i, x, y, z, w, h, d) => { const m = new T.Mesh(b, new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i) })); m.position.set(x, y, z); m.scale.set(w, h, d); s.add(m); };
  s.add(new T.Mesh(new T.SphereGeometry(50, 32, 16), new T.MeshBasicMaterial({ color: new T.Color('#8f9698'), side: T.BackSide })));
  for (const x of [-26, -9, 8, 25]) luz('#fffdf6', 9, x, 30, 8, 5, .5, 34);
  luz('#f4f8ff', 6, -36, 8, 12, .5, 24, 7); luz('#f4f8ff', 5, -34, 8, 28, .5, 24, 6); luz('#fff4e6', 4, 34, 10, 18, .5, 22, 9); luz('#ffffff', 2.6, 6, 12, 40, 14, 16, .5); luz('#ffffff', 1.9, -20, 8, 38, 7, 24, .5);
  luz('#3d4446', 1, 0, -24, 0, 90, .5, 90); luz('#1d2325', 1, 17, 2, 39, 6, 40, .5); luz('#272e30', 1, -9, 0, 40, 5, 40, .5); luz('#2b3234', 1, 36, -6, -4, .5, 26, 16); luz('#5a6163', 1, 0, -10, 44, 90, 12, .5);
  const g = new T.PMREMGenerator(ren), env = g.fromScene(s, .025).texture; g.dispose();
  const m = (k, color, metalness, roughness, o = {}) => { M[k] = new T.MeshStandardMaterial({ color, metalness, roughness, envMap: env, envMapIntensity: .95, ...o }); };
  const raya = document.createElement('canvas'); raya.width = 256; raya.height = 256; const c = raya.getContext('2d');
  for (let y = 0; y < 256; y++) { const v = 205 + azar(y + 3) * 34; c.fillStyle = `rgb(${v},${v},${v})`; c.fillRect(0, y, 256, 1); }
  const cep = new T.CanvasTexture(raya); cep.wrapS = cep.wrapT = T.RepeatWrapping; cep.repeat.set(1, 3);
  m('placa', '#c3c6c5', .92, .36, { roughnessMap: cep, bumpMap: cep, bumpScale: .1 });
  m('inox', '#c6c9c8', .94, .32); m('alu', '#cfd2d1', .93, .34); m('acero', '#9aa0a1', .93, .3); m('oscuro', '#33383a', .75, .4); m('negro', '#16191a', .1, .46); m('goma', '#25292a', 0, .82);
  m('blanco', '#eceeea', 0, .5); m('laton', '#c39a4a', .95, .28); m('silicona', '#6b2622', 0, .58); m('gris', '#8c9597', .1, .6);
  m('azul', '#2466b0', 0, .36); m('cian', '#2fa3c9', 0, .34); m('verde', '#1d5f4a', 0, .62); m('naranja', '#f0a21a', .05, .5); m('hapa', '#a9afaf', .35, .5); m('bobinaPvc', '#8a3a12', 0, .22); m('pavon', '#4b3a31', .72, .46); m('oxido', '#6d3f2b', .5, .6); m('aviso', '#f2c200', 0, .5); m('bobinaAlu', '#c9cdcd', .95, .26);
  m('corte', '#e9e2d2', 0, .85); m('agua', '#3f9fd0', 0, .25); m('cartucho', '#e0703a', .1, .5, { emissive: '#c24a18', emissiveIntensity: .5 }); m('resorte', '#3b464a', .85, .34); m('resorte2', '#9ba5a8', .85, .34); m('marca', '#d0301f', 0, .5); m('producto', '#ecd9a8', 0, .42); m('producto2', '#b9683a', 0, .38);
  m('ambar', '#f58a1f', .25, .42, { emissive: '#d86400', emissiveIntensity: .34 });
  m('vidrio', '#9fb4b6', 0, .05, { envMapIntensity: .3, transparent: true, opacity: .1, depthWrite: false, side: T.DoubleSide });
  m('humo', '#9fb6bd', .1, .08, { transparent: true, opacity: .3, depthWrite: false, side: T.DoubleSide });
  m('pvc', '#ffffff', 0, .1, { transparent: true, opacity: .6, depthWrite: false, side: T.DoubleSide, vertexColors: true });
  m('pvcF', '#c76a22', 0, .1, { transparent: true, opacity: .62, depthWrite: false, side: T.DoubleSide });
  m('alveolo', '#ffffff', 0, .07, { transparent: true, opacity: .6, depthWrite: false, side: T.DoubleSide });
  m('foil', '#c9cdcf', .9, .3, { side: T.DoubleSide });
  m('claro', '#e6e7e4', .15, .4); m('piel', '#cfd2d1', .9, .34, { roughnessMap: cep, bumpMap: cep, bumpScale: .1 }); m('rojo', '#c2281c', .05, .45); m('pantalla', '#16242b', .1, .2); m('tubo', '#e8eeee', .05, .2, { transparent: true, opacity: .42, depthWrite: false, side: T.DoubleSide }); m('cadena', '#4a5356', .85, .4); m('ventosa', '#b0523c', 0, .6);
  M.ambarD = M.ambar.clone(); M.ambarD.side = T.DoubleSide;
  M.ambarC = new T.MeshStandardMaterial({ color: '#ffbe73', roughness: .85, envMap: env, emissive: '#d86400', emissiveIntensity: .2 }); M.ambarT = new T.MeshStandardMaterial({ color: '#f58a1f', envMap: env, transparent: true, opacity: .75, side: T.DoubleSide, depthWrite: false });
  // Huella del metal: cepillado fino, manchas suaves y roce en las aristas. Se calcula en el sitio, sin imágenes.
  for (const [k, raya, mancha] of [['placa', .12, .2], ['inox', .5, .34], ['alu', .22, .26], ['acero', .3, .3], ['piel', .3, .3], ['oscuro', .15, .3], ['laton', .2, .25], ['pavon', .25, .5], ['oxido', .1, .8], ['foil', .1, .2], ['bobinaAlu', .1, .2], ['silicona', 0, .25]]) if (M[k]) huella(M[k], raya, mancha);
  m('fantasma', '#9fabae', .2, .5, { transparent: true, opacity: .16, depthWrite: false });
}

/* ───── Formas ───── */
export const limpia = (g) => { const n = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(n.attributes)) if (k !== 'position' && k !== 'normal') n.deleteAttribute(k); n.clearGroups(); return n; };
export function caja(w, h, d, b = .22) { // caja con el canto matado: el canto es lo que atrapa la luz
  b = Math.min(b * .42, w / 3, h / 3, d / 3); const a = [w / 2, h / 2, d / 2], i = a.map((v) => v - b), p = [], tri = (...q) => {
    const [A, B, C] = q.map((v) => new T.Vector3(...v)), n = B.clone().sub(A).cross(C.clone().sub(A)); if (n.dot(A.clone().add(B).add(C)) < 0) p.push(...q[0], ...q[2], ...q[1]); else p.push(...q[0], ...q[1], ...q[2]); };
  const cuad = (A, B, C, D) => { tri(A, B, C); tri(A, C, D); }, v = (eje, s, [u, su], [t, st]) => { const r = []; r[eje] = s * a[eje]; r[u] = su * i[u]; r[t] = st * i[t]; return r; };
  for (const e of [0, 1, 2]) { const u = (e + 1) % 3, t = (e + 2) % 3; for (const s of [-1, 1]) cuad(v(e, s, [u, -1], [t, -1]), v(e, s, [u, 1], [t, -1]), v(e, s, [u, 1], [t, 1]), v(e, s, [u, -1], [t, 1]));
    for (const su of [-1, 1]) for (const st of [-1, 1]) cuad(v(u, su, [t, st], [e, -1]), v(u, su, [t, st], [e, 1]), v(t, st, [e, 1], [u, su]), v(t, st, [e, -1], [u, su])); }
  for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) tri([x * a[0], y * i[1], z * i[2]], [x * i[0], y * a[1], z * i[2]], [x * i[0], y * i[1], z * a[2]]);
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); return g;
}
export const cil = (r, h, n = 24, r2 = r) => new T.CylinderGeometry(r2, r, h, n);
export const eje = (r, l, n = 24) => cil(r, l, n).rotateX(PI / 2); // acostado, a lo largo de z
export const torno = (p, n = 32) => toCreasedNormals(new T.LatheGeometry(p.map((q) => new T.Vector2(...q)), n), .6);
export const tubo = (r, ...p) => new T.TubeGeometry(new T.CatmullRomCurve3(p.map((q) => new T.Vector3(...q)), false, 'catmullrom', .5), Math.max(14, p.length * 9), r, 9);
export const perilla = (r = 1.5) => mergeGeometries([cil(r * .62, r * .8, 16), ...[0, 1, 2, 3].map((i) => cil(r * .36, r * .72, 10).translate(Math.cos(i * PI / 2) * r * .72, 0, Math.sin(i * PI / 2) * r * .72)), cil(r * .3, r * 1.3, 10).translate(0, -r * .8, 0)].map(limpia));
export const rodillo = (r, l) => mergeGeometries([torno([[0, -l / 2], [r, -l / 2], [r, l / 2 - .5], [r * .9, l / 2 - .3], [r * .9, l / 2], [r * .55, l / 2], [r * .5, l / 2 + .5], [0, l / 2 + .5]], 28).rotateX(PI / 2)].map(limpia));
export function loft(S) { // cada sección: [y, medio ancho, medio fondo, radio]
  const n = 32, p = [], q = S.map(([y, a, b, r]) => Array.from({ length: n }, (_, i) => { const t = (i + .5) / n * 2 * PI, c = Math.cos(t), s = Math.sin(t), m = 2 + 6 * (1 - r), k = (Math.abs(c) ** m + Math.abs(s) ** m) ** (-1 / m); return [a * c * k, y, b * s * k]; }));
  for (let j = 0; j < S.length - 1; j++) for (let i = 0; i < n; i++) { const A = q[j][i], B = q[j][(i + 1) % n], C = q[j + 1][(i + 1) % n], D = q[j + 1][i]; p.push(...A, ...D, ...C, ...A, ...C, ...B); }
  let g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); return toCreasedNormals(g, .75);
}
export const forma = (pts, huecos = []) => { const f = new T.Shape(pts.map((q) => new T.Vector2(...q))); for (const [x, y, r] of huecos) { const h = new T.Path(); h.absarc(x, y, r, 0, 2 * PI, true); f.holes.push(h); } return f; };
// Perfil extruido que devuelve aparte las tapas: así la cara del corte lleva su propio color.
export function perfil(f, z0, z1) { const g = new T.ExtrudeGeometry(f, { depth: z1 - z0, bevelEnabled: false, curveSegments: 10 }).translate(0, 0, z0), r = [0, 1].map((m) => { const G = g.groups.find((q) => q.materialIndex === m), n = new T.BufferGeometry(); for (const k of ['position', 'normal']) n.setAttribute(k, new T.BufferAttribute(g.attributes[k].array.slice(G.start * 3, (G.start + G.count) * 3), 3)); return n; }); return { tapa: r[0], lado: r[1] }; }

/* ───── Camino de la película: círculos y el sentido en que los abraza (1 = contrario al reloj) ───── */
export function camino(C, paso = .4) {
  const A = []; for (let i = 0; i < C.length - 1; i++) { const a = C[i], b = C[i + 1], dx = b.x - a.x, dy = b.y - a.y; A.push(Math.atan2(dy, dx) - Math.asin((b.d * b.r - a.d * a.r) / Math.hypot(dx, dy))); }
  const en = (c, t) => [c.x + c.d * c.r * Math.sin(t), c.y - c.d * c.r * Math.cos(t)], p = [en(C[0], A[0])];
  for (let i = 1; i < C.length; i++) { const c = C[i]; p.push(en(c, A[i - 1])); if (i === C.length - 1) break; let g = (A[i] - A[i - 1]) * c.d; g = ((g % (2 * PI)) + 2 * PI) % (2 * PI); if (g > 6) g = 0; const n = Math.max(2, Math.ceil(g * 9)); for (let k = 1; k <= n; k++) p.push(en(c, A[i - 1] + c.d * g * k / n)); }
  const S = [0]; for (let i = 1; i < p.length; i++) S.push(S[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
  const L = S.at(-1), N = Math.ceil(L / paso), q = []; let j = 0; for (let i = 0; i <= N; i++) { const s = L * i / N; while (j < S.length - 2 && S[j + 1] < s) j++; const k = (s - S[j]) / (S[j + 1] - S[j] || 1); q.push([mezcla(p[j][0], p[j + 1][0], k), mezcla(p[j][1], p[j + 1][1], k)]); }
  return { L, q, en(s) { const u = lim(s / L) * N, i = Math.min(N - 1, Math.floor(u)), k = u - i, a = q[i], b = q[i + 1]; return [mezcla(a[0], b[0], k), mezcla(a[1], b[1], k), Math.atan2(b[1] - a[1], b[0] - a[0])]; },
    busca(x, y) { let m = 1e9, r = 0; q.forEach((a, i) => { const d = Math.hypot(a[0] - x, a[1] - y); if (d < m) { m = d; r = i; } }); return L * r / N; } };
}
export function cinta(pts, z0, z1, mat) {
  const p = [], n = [], ix = []; pts.forEach(([x, y], i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], t = Math.atan2(b[1] - a[1], b[0] - a[0]); p.push(x, y, z0, x, y, z1); n.push(-Math.sin(t), Math.cos(t), 0, -Math.sin(t), Math.cos(t), 0); if (i) ix.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2 - 1, i * 2 + 1, i * 2); });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); g.setIndex(ix); const m = new T.Mesh(g, mat); m.renderOrder = 3; m.userData.mat = mat; return m;
}
/* ───── Letreros pintados ───── */
export function letrero(w, h, res, f) { const c = document.createElement('canvas'); c.width = w * res; c.height = h * res; const g = c.getContext('2d'); g.scale(res, res); f(g, w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: t, roughness: .55, envMap: M.inox.envMap, envMapIntensity: .6, transparent: true })); }


/* ───── Escena ───── */
// VISTAS: nombre → [centro, tamaño que debe caber, giro y altura de la cámara en grados]. `cadaCuadro(t)` mueve la máquina.
export function crearEscena(caja3, { aria, VISTAS, ciclo, primera }) {
  const lienzo = document.createElement('canvas'); lienzo.setAttribute('aria-label', aria); lienzo.setAttribute('role', 'img');
  const ren = new T.WebGLRenderer({ canvas: lienzo, antialias: true, alpha: true, powerPreference: 'high-performance' });
  ren.toneMapping = T.ACESFilmicToneMapping; ren.toneMappingExposure = 1.02; ren.shadowMap.enabled = true; ren.shadowMap.type = T.PCFSoftShadowMap; materiales(ren); const sombra = crearSombra(ren);
  const marcas = document.createElement('div'); marcas.className = 'marcas3'; caja3.append(lienzo, marcas); let puestas = [];
  const esc = new T.Scene(), cam = new T.PerspectiveCamera(26, 1, 10, 4000), sol = new T.DirectionalLight('#fff6ea', 1.7); esc.add(sol, sol.target, new T.HemisphereLight('#ffffff', '#6f7675', .3)); sol.castShadow = true; sol.shadow.mapSize.set(1536, 1536); sol.shadow.bias = -.0006; sol.shadow.normalBias = .12;
  const mando = new OrbitControls(cam, lienzo); mando.enableDamping = true; mando.dampingFactor = .09; mando.maxPolarAngle = 1.72; mando.minPolarAngle = .3; mando.rotateSpeed = .75;
  const e = { esc, cam, ren, sol, mando, lienzo, M, VISTAS, G: {}, cadaCuadro() {}, foco: primera, t: .3, paro: false, sucio: 2 };
  const lotes = {}, G = e.G;
  e.grupo = (n, padre) => { if (!G[n]) { G[n] = new T.Group(); G[n].name = n; (padre ? e.grupo(padre) : esc).add(G[n]); } return G[n]; };
  e.pon = (n, mat, g, x = 0, y = 0, z = 0) => { e.grupo(n); ((lotes[n] ??= {})[mat] ??= []).push(limpia(g).translate(x, y, z)); };
  e.decal = (n, w, h, x, y, z, f, giro = 0, res = 14) => { const m = letrero(w, h, res, f); m.position.set(x, y, z); m.rotation.y = giro; m.userData.letra = 1; e.grupo(n).add(m); return m; };
  e.junta = () => { for (const n in lotes) { for (const k in lotes[n]) { const m = new T.Mesh(mergeGeometries(lotes[n][k]), M[k]), v = M[k].transparent; m.userData.mat = M[k]; m.castShadow = m.receiveShadow = !v; if (v) m.renderOrder = 5; e.grupo(n).add(m); } delete lotes[n]; } esc.traverse((m) => { if (m.isMesh) m.userData.mat ??= m.material; }); };
  const piso = new T.Mesh(new T.PlaneGeometry(2400, 1800), new T.ShadowMaterial({ opacity: .2 })); piso.rotation.x = -PI / 2; piso.receiveShadow = true; piso.userData.piso = 1; esc.add(piso);

  /* Letreros con línea: [texto, punto, [dx, dy]] */
  e.rotula = (L) => { marcas.replaceChildren(); puestas = L.map(([t, p, d]) => { const l = document.createElement('i'), m = document.createElement('div'); m.className = 'marca3'; m.textContent = t; marcas.append(l, m); return { l, m, p, d, w: 0, h: 0 }; }); marcas.append(...puestas.map((q) => q.m)); for (const q of puestas) { q.w = q.m.offsetWidth / 2; q.h = q.m.offsetHeight / 2; } e.sucio = 2; };
  const er = new T.Vector3();
  const coloca = () => { const k = Math.min(1.25, Math.max(.62, Math.min(ancho, alto) / 440)), der = innerWidth > innerHeight && !caja3.parentNode.classList.contains('lejos') ? 50 : 8, va = [], bt = caja3.parentNode.querySelector('#pausa'), bx = bt ? bt.offsetLeft - 6 : 1e4, by = bt ? bt.offsetTop - 5 : 1e4; for (const q of puestas) { if (!q.w) { q.w = q.m.offsetWidth / 2; q.h = q.m.offsetHeight / 2; } er.set(...(typeof q.p === 'function' ? q.p() : q.p)).project(cam); const x = (er.x + 1) / 2 * ancho, y = (1 - er.y) / 2 * alto, f = er.z > 1 || x < -4 || x > ancho + 4 || y < -4 || y > alto + 4; let cx = Math.min(ancho - der - q.w, Math.max(8 + q.w, x + q.d[0] * k)), cy = Math.min(alto - q.h - 18, Math.max(q.h + 22, y + q.d[1] * k));
      if (cx + q.w > bx && cy + q.h > by) { if (bx - 2 * q.w > 8) cx = bx - q.w; else cy = by - q.h; } // no tapa el botón de parar
      for (const o of va) if (Math.abs(o.x - cx) < o.w + q.w + 4 && Math.abs(o.y - cy) < o.h + q.h + 4) cy = o.y + (cy < o.y && o.y - o.h - 2 * q.h > 26 ? -1 : 1) * (o.h + q.h + 5); va.push({ x: cx, y: cy, w: q.w, h: q.h });
      q.m.style.opacity = q.l.style.opacity = f ? 0 : 1; q.m.style.transform = `translate(${cx.toFixed(1)}px,${cy.toFixed(1)}px) translate(-50%,-50%)`; q.l.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${Math.atan2(cy - y, cx - x)}rad)`; q.l.style.width = `${Math.hypot(cx - x, cy - y).toFixed(1)}px`; } };

  /* Cámara: busca la distancia para que la zona quepa entera */
  let ancho = 0, alto = 0, destino = null; const salida = { p: new T.Vector3(), q: new T.Vector3() };
  function calcula(nombre) {
    const [c, s, az, el] = VISTAS[nombre], a = az * PI / 180, b = el * PI / 180, dir = new T.Vector3(Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)), cen = new T.Vector3(...c), der = new T.Vector3(Math.cos(a), 0, -Math.sin(a)), arr = dir.clone().cross(der), tv = Math.tan(cam.fov * PI / 360), th = tv * cam.aspect; let d = 0;
    for (const x of [-.5, .5]) for (const y of [-.5, .5]) for (const z of [-.5, .5]) { const v = new T.Vector3(x * s[0], y * s[1], z * s[2]), q = v.dot(dir); d = Math.max(d, q + Math.abs(v.dot(der)) / th, q + Math.abs(v.dot(arr)) / tv); }
    return { p: cen.clone().addScaledVector(dir, d * 1.05), q: cen };
  }
  e.vuela = (ya, dura = 1200) => { if (!ancho) return; destino = calcula(e.foco); const [, s, az] = VISTAS[e.foco], g = Math.max(s[0], s[1], s[2]) * .72 + 26, c = destino.q, at = Math.abs(((az + 540) % 360) - 180) > 90 ? -1 : 1;
    sol.position.set(c.x - g * .5 * at, c.y + g * 1.5, c.z + g * 1.25 * at); sol.target.position.copy(c); Object.assign(sol.shadow.camera, { left: -g, right: g, top: g, bottom: -g, near: 1, far: g * 5 }); sol.shadow.camera.updateProjectionMatrix();
    salida.p.copy(cam.position).sub(mando.target); salida.q.copy(mando.target); destino.t = ya || quieto ? 1 : 0; destino.dura = dura; if (destino.t) { cam.position.copy(destino.p); mando.target.copy(destino.q); destino = null; } mando.minDistance = 10; mando.maxDistance = 2200; e.sucio = 2; };
  mando.addEventListener('start', () => { destino = null; e.toco?.(); }); mando.addEventListener('change', () => { e.sucio = 2; });
  let baja = 1, lentos = 0, antes = 0;
  const mide = () => { const r = caja3.getBoundingClientRect(); if (!r.width || !r.height || (r.width === ancho && r.height === alto)) return; const una = !ancho; ancho = r.width; alto = r.height; ren.setPixelRatio(Math.min(2, devicePixelRatio || 1) * baja); ren.setSize(ancho, alto, false); cam.aspect = ancho / alto; cam.updateProjectionMatrix(); e.midio?.(ancho, alto); (una || !e.libre) && e.vuela(true); if (una) lienzo.classList.add('lista'); };
  new ResizeObserver(mide).observe(caja3);
  lienzo.addEventListener('webglcontextlost', (x) => { x.preventDefault(); caja3.dispatchEvent(new CustomEvent('sin3d')); });

  /* Tocar una pieza: gana la primera que no sea vidrio */
  const rayo = new T.Raycaster(), pt = new T.Vector2(); let aba = null;
  lienzo.addEventListener('pointerdown', (x) => { aba = [x.clientX, x.clientY, x.timeStamp]; });
  lienzo.addEventListener('pointerup', (x) => { if (!aba || !e.toca || Math.hypot(x.clientX - aba[0], x.clientY - aba[1]) > 8 || x.timeStamp - aba[2] > 600) return; const r = lienzo.getBoundingClientRect(); pt.set((x.clientX - r.left) / r.width * 2 - 1, 1 - (x.clientY - r.top) / r.height * 2); e.toca(e.en(pt)); });
  const seve = (o) => { for (; o; o = o.parent) if (!o.visible) return false; return true; };
  e.en = (p) => { rayo.setFromCamera(p, cam); const L = []; esc.traverse((m) => { if (m.isMesh && !m.isInstancedMesh && !m.userData.piso && !m.material.transparent && seve(m)) L.push(m); }); const h = rayo.intersectObjects(L, false)[0]; if (!h) return null; const n = []; for (let o = h.object; o && o !== esc; o = o.parent) if (o.name) n.push(o.name); return n; };

  const esA = new T.Spherical(), esB = new T.Spherical();
  function cuadro(ms) {
    requestAnimationFrame(cuadro); const cru = ms - antes, dt = Math.min(60, cru); antes = ms; if (document.hidden || !ancho || caja3.hidden) return;
    if (!e.paro) { e.t += dt / ciclo; e.sucio = Math.max(e.sucio, 1); }
    if (destino) { destino.t = Math.min(1, destino.t + dt / destino.dura); const k = destino.t < .5 ? 4 * destino.t ** 3 : 1 - (-2 * destino.t + 2) ** 3 / 2; // gira alrededor de la máquina en vez de atravesarla
      esA.setFromVector3(salida.p); esB.setFromVector3(er.copy(destino.p).sub(destino.q)); mando.target.lerpVectors(salida.q, destino.q, k); let g = esB.theta - esA.theta; g -= Math.round(g / 2 / PI) * 2 * PI; const lejos = Math.sin(Math.PI * k) * Math.min(1, Math.abs(g) / 2) * .35; cam.position.setFromSphericalCoords(Math.exp(mezcla(Math.log(esA.radius || 1), Math.log(esB.radius), k) + lejos), mezcla(esA.phi, esB.phi, k) - lejos * .5, esA.theta + g * k).add(mando.target); if (destino.t >= 1) destino = null; e.sucio = 2; cam.lookAt(mando.target); } else mando.update();
    if (!e.sucio) return; e.sucio--; const d = cam.position.distanceTo(mando.target); cam.near = Math.max(4, d * .2); cam.far = d * 4 + 700; cam.updateProjectionMatrix();
    e.cadaCuadro(e.t); sombra.pinta(esc, cam, Math.min(10, Math.max(2.2, d * .03))); coloca();
    // Si el celular no alcanza, primero se quitan las sombras de contacto, luego baja la nitidez y al final las sombras.
    if (!destino && cru > 42 && cru < 400) lentos++; else if (lentos) lentos -= .25; if (lentos > 24) { lentos = 0; if (sombra.activa) sombra.suelta(); else if (baja > .55) { baja -= .22; ren.setPixelRatio(Math.min(2, devicePixelRatio || 1) * baja); ren.setSize(ancho, alto, false); } else if (sol.castShadow) sol.castShadow = false; sombra.pinta(esc, cam); e.sucio = 2; }
  }
  e.arranca = () => { const g = new T.Group(); for (const k of ['ambar', 'ambarC', 'ambarD', 'ambarT', 'fantasma']) { const m = new T.Mesh(new T.BoxGeometry(1, 1, 1), M[k]); m.receiveShadow = true; g.add(m, new T.InstancedMesh(m.geometry, M[k], 1)); } esc.add(g); ren.compile(esc, cam); esc.remove(g); e.cadaCuadro(e.t); mide(); requestAnimationFrame(cuadro); };
  return e;
}
