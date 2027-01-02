// Explorar libre: dejar una parte sola, ver a través de las demás u ocultarla, y acercarse con doble toque.
import { T, M } from './motor.js?v=2';

// PARTES: id de la parte → grupos de la escena que la forman. Lo que no esté en ninguna se trata como «el resto».
export function crearLibre({ esc, PARTES }) {
  const de = {}; for (const id in PARTES) for (const g of PARTES[id]) de[g] ??= id;
  const dueno = (m) => { for (let o = m; o && o !== esc; o = o.parent) if (de[o.name]) return de[o.name]; return null; };
  let id = null, modo = 'normal', marca = false;
  return {
    dueno, get modo() { return modo; },
    pon(i, m = 'normal', luz = false) { id = i; modo = PARTES[i]?.length ? m : 'normal'; marca = luz; },
    // Se llama después de que la escena arma su vista normal.
    aplica() {
      esc.traverse((m) => {
        if (!m.isMesh || m.userData.piso || m.userData.detras) return;
        if (m.userData.fuera) { m.visible = true; m.userData.fuera = 0; }
        if (!id || (modo === 'normal' && !marca)) return;
        const mia = dueno(m) === id;
        if (modo === 'sola' && !mia || modo === 'oculta' && mia) { if (m.visible) { m.visible = false; m.userData.fuera = 1; } }
        else if (modo === 'tras' && !mia && !m.isInstancedMesh) { if (m.userData.letra || m.material.map) { m.visible = false; m.userData.fuera = 1; } else m.material = M.fantasma; }
      });
      if (modo === 'sola' || modo === 'tras') for (let n of PARTES[id]) esc.traverse((o) => { if (o.name === n) for (let p = o; p && p !== esc; p = p.parent) p.visible = true; });
    }
  };
}
// Doble toque: la cámara se acerca al punto tocado. Un arrastre con dos dedos (o con el botón derecho) mueve la vista.
export function acercar({ lienzo, cam, mando, esc, sucio, min = 14 }) {
  mando.enablePan = true; mando.screenSpacePanning = true; mando.panSpeed = .9; mando.zoomToCursor = true;
  const rayo = new T.Raycaster(), q = new T.Vector2(); let antes = null, va = 0;
  lienzo.addEventListener('pointerup', (x) => {
    const a = antes; antes = { t: x.timeStamp, x: x.clientX, y: x.clientY }; if (!a || x.timeStamp - a.t > 340 || Math.hypot(x.clientX - a.x, x.clientY - a.y) > 24) return; antes = null;
    const r = lienzo.getBoundingClientRect(); q.set((x.clientX - r.left) / r.width * 2 - 1, 1 - (x.clientY - r.top) / r.height * 2); rayo.setFromCamera(q, cam);
    const seve = (o) => { for (; o; o = o.parent) if (!o.visible) return false; return true; }, L = []; esc.traverse((m) => { if (m.isMesh && !m.userData.piso && seve(m) && !m.material.transparent) L.push(m); });
    const h = rayo.intersectObjects(L, false)[0]; if (!h) return;
    const p0 = cam.position.clone(), t0 = mando.target.clone(), t1 = h.point.clone(), d = Math.max(min, p0.distanceTo(t0) * .48), p1 = t1.clone().add(p0.clone().sub(t0).setLength(d)), k0 = performance.now(), yo = ++va;
    const paso = (t) => { if (yo !== va) return; const k = Math.min(1, (t - k0) / 620), s = k * k * (3 - 2 * k); mando.target.lerpVectors(t0, t1, s); cam.position.lerpVectors(p0, p1, s); sucio(); if (k < 1) requestAnimationFrame(paso); }; requestAnimationFrame(paso);
  });
  lienzo.addEventListener('pointerdown', () => { va++; });
}
