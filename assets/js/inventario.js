// ============================================================================
//  INVENTARIO REAL DE ALMACEN (reporte RE356 de MiPortal)
// ============================================================================
//  Llega por dos caminos:
//    - La nube: scripts/portal-bridge corre en un PC de planta, baja el RE356 y
//      lo deja en la coleccion "inventario" de Firestore. Lo ve todo el taller.
//    - Un archivo: en la vista Almacen se puede cargar el RE356 bajado a mano.
//      Se lee en el navegador y se queda SOLO en este equipo; no se sube nada.
//  Si hay de los dos, manda el mas reciente.
//
//  Por que la app no se lo pide directamente al portal: esta pagina va por
//  HTTPS y el navegador prohibe llamar a http://miportal:9010 (contenido
//  mixto), y ademas el portal no permite CORS. Por eso el portal empuja.
//
//  DE DONDE SALE UNA EXISTENCIA, por orden de mando (ver existenciaEfectiva):
//    1. Lo escrito a mano en la tabla  -> coleccion "datos"     (gana siempre)
//    2. Lo que dice el portal          -> este modulo
//    3. Lo que traia el Excel del plan -> assets/equipos.js (r.e)
//  El puente NO escribe nunca en "datos": una correccion hecha contando piezas
//  en el estante no se puede perder en la siguiente pasada.
// ============================================================================

window.INVENTARIO = (function () {
  const cloud = window.CLOUD || { db: null, enabled: false };

  const CLAVE_NUBE = "equipos-inventario-v1";
  const CLAVE_LOCAL = "equipos-inventario-local-v1";
  const vacio = () => ({ porCodigo: {}, estado: { actualizado: "", articulos: 0, origen: "" } });

  let nube = vacio();
  let local = vacio();
  let conexion = { conectado: false, error: "" };
  let nubeCount = 0;
  let localCount = 0;
  let activoCache = nube;

  function recalcActivo() {
    nubeCount = Object.keys(nube.porCodigo).length;
    localCount = Object.keys(local.porCodigo).length;
    nube.estado.articulos = nubeCount;
    local.estado.articulos = localCount;
    const tN = Date.parse(nube.estado.actualizado) || 0;
    const tL = Date.parse(local.estado.actualizado) || 0;
    activoCache = (localCount > 0 && (nubeCount === 0 || tL > tN)) ? local : nube;
  }

  // IndexedDB para la copia de la nube (5.000+ artículos superan el límite de 5 MB de localStorage)
  const IDB_NAME = "fc-inventario-cache";
  const IDB_STORE = "kv";
  let idbProm = null;
  function abrirIDB() {
    if (typeof indexedDB === "undefined") return Promise.resolve(null);
    if (!idbProm) {
      idbProm = new Promise((resolve) => {
        try {
          const req = indexedDB.open(IDB_NAME, 1);
          req.onupgradeneeded = () => { if (!req.result.objectStoreNames.contains(IDB_STORE)) req.result.createObjectStore(IDB_STORE); };
          req.onsuccess = () => resolve(req.result);
          req.onerror = () => resolve(null);
        } catch (e) { resolve(null); }
      });
    }
    return idbProm;
  }
  function idbLeer(clave) {
    return abrirIDB().then((db) => !db ? null : new Promise((resolve) => {
      try {
        const tx = db.transaction(IDB_STORE, "readonly");
        const req = tx.objectStore(IDB_STORE).get(clave);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => resolve(null);
      } catch (e) { resolve(null); }
    }));
  }
  function idbGuardar(clave, dato) {
    return abrirIDB().then((db) => !db ? false : new Promise((resolve) => {
      try {
        const tx = db.transaction(IDB_STORE, "readwrite");
        tx.objectStore(IDB_STORE).put(dato, clave);
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => resolve(false);
      } catch (e) { resolve(false); }
    }));
  }

  function leer(clave) {
    try { const g = JSON.parse(localStorage.getItem(clave) || "{}"); return { porCodigo: g.porCodigo || {}, estado: { ...vacio().estado, ...(g.estado || {}) } }; }
    catch (e) { return vacio(); }
  }
  function guardar(clave, dato) {
    if (clave === CLAVE_NUBE) {
      idbGuardar(clave, dato);
      return true;
    }
    try { localStorage.setItem(clave, JSON.stringify(dato)); return true; }
    catch (e) { idbGuardar(clave, dato); return false; }
  }
  nube = leer(CLAVE_NUBE);
  local = leer(CLAVE_LOCAL);
  recalcActivo();
  const idbListo = idbLeer(CLAVE_NUBE).then((g) => {
    if (g && g.porCodigo && Object.keys(g.porCodigo).length > nubeCount) {
      nube = { porCodigo: g.porCodigo, estado: { ...vacio().estado, ...(g.estado || {}) } };
      recalcActivo();
      repintar();
    }
  });

  // El codigo interno se normaliza igual que en el lector (lector-inventario.mjs):
  // el Excel del portal a veces lo entrega como numero y el plan como texto.
  function norm(v) {
    if (v === null || v === undefined) return "";
    const s = String(v).trim().toUpperCase().replace(/\s+/g, "").replace(/\.0+$/, "");
    return s === "N/A" || s === "NA" || s === "-" ? "" : s;
  }

  function sitiosDe(v) {
    if (Array.isArray(v)) return v;
    try { const a = JSON.parse(v || "[]"); return Array.isArray(a) ? a : []; } catch (e) { return []; }
  }

  function registro(v, cod) {
    return {
      cod, desc: v.desc || "", exist: v.exist ?? null, ub: v.ub || "", alm: v.alm || "", um: v.um || "",
      min: v.min ?? null, consumo: v.consumo ?? null, pu: v.pu ?? null,
      // M = compra automatica (el MRP lo pide solo), N = a mano; dias = plazo de compra
      mrp: v.mrp || "", dias: v.dias ?? null,
      sitios: sitiosDe(v.sitios), actualizado: v.actualizado || "",
    };
  }

  // Manda el conjunto mas reciente de los dos que haya (O(1) usando referencia cacheada).
  function activo() { return activoCache; }

  function de(cod) {
    const k = norm(cod);
    return k ? activoCache.porCodigo[k] || null : null;
  }

  function diasDesdeActualizacion() {
    const t = Date.parse(activo().estado.actualizado);
    return Number.isFinite(t) ? Math.floor((Date.now() - t) / 86400000) : null;
  }

  // Una existencia de hace tres semanas se parece demasiado a la foto vieja del
  // Excel: la app lo avisa en vez de darla por buena.
  function frescura() {
    const d = diasDesdeActualizacion();
    if (d === null) return { estado: "sin-datos", texto: "Sin inventario del portal" };
    const cuando = d === 0 ? "de hoy" : d === 1 ? "de ayer" : `de hace ${d} dias`;
    const donde = activo() === local && !local.estado.enNube ? " (solo en este equipo)" : "";
    return { estado: d <= 7 ? "fresco" : "viejo", texto: `Inventario ${cuando}${donde}` };
  }

  function repintar() {
    try {
      window.renderPlanIfVisible?.();
      window.renderFichaSiVisible?.();
      window.almRenderSiVisible?.();
      window.NUCLEO?.emitir("inventario");
    } catch (e) { console.error("[Inventario] repintando:", e); }
  }

  // Carga un RE356 ya leido (filas de lector-inventario.mjs). Solo local.
  function cargarLocal(filas, meta = {}) {
    const porCodigo = {};
    const ahora = new Date().toISOString();
    filas.forEach((f) => { const k = norm(f.cod); if (k) porCodigo[k] = registro({ ...f, actualizado: ahora }, k); });
    local = { porCodigo, estado: { actualizado: ahora, articulos: Object.keys(porCodigo).length, origen: "archivo", archivo: meta.archivo || "" } };
    recalcActivo();
    const cupo = guardar(CLAVE_LOCAL, local);
    repintar();
    return { articulos: local.estado.articulos, guardado: cupo };
  }

  // Sube a la nube un RE356 cargado en este equipo, para que lo vea todo el
  // taller (lo mismo que hace el puente de MiPortal). Solo escribe los códigos
  // que cambiaron y marca en 0 los que el reporte ya no lista (agotados).
  // Con la copia local de Firestore, lo escrito sin señal queda guardado en el
  // navegador y sube solo al volver la conexión, aunque se recargue la página.
  async function subirNube(filas) {
    if (!(cloud.enabled && cloud.db)) return { ok: false, motivo: "no hay nube configurada" };
    const ahora = new Date().toISOString();
    const quien = window.NUCLEO ? window.NUCLEO.usuario.get() : "";
    const cambios = [];
    const vistos = new Set();
    filas.forEach((f) => {
      const k = norm(f.cod);
      if (!k || vistos.has(k)) return;
      vistos.add(k);
      const prev = nube.porCodigo[k];
      const reg = { cod: k, desc: f.desc || "", exist: f.exist ?? null, ub: f.ub || "", alm: f.alm || "", um: f.um || "", min: f.min ?? null, consumo: f.consumo ?? null, pu: f.pu ?? null, mrp: f.mrp || "", dias: f.dias ?? null, sitios: JSON.stringify(f.sitios || []), actualizado: ahora, fuente: "app", agotado: false };
      // M/N y los dias de compra solo cuentan como cambio si la nube ya los
      // tenia. Los articulos subidos antes de que existieran no los traen, y si
      // contaran, la primera carga reescribiria los ~5.000 y cada equipo bajaria
      // el inventario entero ese dia (la cuota gratis es de 50.000 lecturas).
      // Se van llenando al cambiar otra cosa; mientras, salen del maestro.
      const cambioCompra = (prev && prev.mrp && prev.mrp !== reg.mrp) || (prev && prev.dias !== null && prev.dias !== undefined && prev.dias !== reg.dias);
      if (!prev || prev.exist !== reg.exist || prev.pu !== reg.pu || prev.ub !== reg.ub || prev.min !== reg.min || prev.consumo !== reg.consumo || cambioCompra || prev.desc !== reg.desc || JSON.stringify(prev.sitios || []) !== reg.sitios) cambios.push(reg);
    });
    // Lo que el reporte no lista se agotó (el RE356 no trae los ceros). Pero si
    // el archivo trae mucho menos que lo que hay en la nube, es un reporte
    // parcial (filtrado por familia o almacén) y no se da nada por agotado.
    const conExistencia = Object.values(nube.porCodigo).filter((a) => Number(a.exist) > 0);
    const parcial = conExistencia.length > 0 && vistos.size < conExistencia.length * 0.5;
    let agotados = 0;
    if (!parcial) conExistencia.forEach((a) => {
      if (vistos.has(a.cod)) return;
      agotados++;
      cambios.push({ cod: a.cod, exist: 0, actualizado: ahora, fuente: "app", agotado: true });
    });
    try {
      const lotes = [];
      for (let i = 0; i < cambios.length; i += 400) {
        const b = cloud.db.batch();
        cambios.slice(i, i + 400).forEach((c) => b.set(cloud.db.collection("inventario").doc(c.cod), c, { merge: true }));
        lotes.push(b.commit());
      }
      lotes.push(cloud.db.collection("inventario_meta").doc("estado").set({ actualizado: ahora, articulos: vistos.size, origen: "app", por: quien, fuente: "app" }, { merge: true }));
      await Promise.all(lotes);
      local.estado.enNube = ahora;
      guardar(CLAVE_LOCAL, local);
      return { ok: true, cambios: cambios.length, agotados, parcial };
    } catch (e) {
      console.error("[Inventario] subir:", e);
      return { ok: false, motivo: e && e.code === "permission-denied" ? "la nube no deja escribir el inventario (revisa las reglas en Conexión y ajustes)" : e && e.code === "resource-exhausted" ? "se acabó la cuota diaria de Firebase; vuelve a intentarlo mañana" : (e && e.message) || "error" };
    }
  }

  function olvidarLocal() {
    local = vacio();
    recalcActivo();
    try { localStorage.removeItem(CLAVE_LOCAL); } catch (e) {}
    repintar();
  }

  // El inventario tiene más de 5.000 artículos. Antes se escuchaba la colección
  // entera en cada visita: 5.000 lecturas por persona y por recarga, y el plan
  // gratuito de Firebase da 50.000 al día. Ahora se escucha solo el sello de
  // la última carga (1 lectura) y la colección se baja completa únicamente
  // cuando ese sello cambia; mientras tanto se usa la copia de este navegador.
  //
  // Y cuando cambia, no se baja entera: cada artículo guarda en "actualizado"
  // cuándo se subió, así que con copia aquí se piden solo los que cambiaron
  // después de la carga anterior (una carga del RE356 suele mover unos cientos,
  // no 5.000). Los agotados no se borran de la nube: quedan con existencia 0,
  // para que esta consulta también se entere de ellos.
  let bajando = false;
  function bajarColeccion(sello) {
    if (bajando) return;
    bajando = true;
    const previo = nube.estado.sello || "";
    const hayCopia = Object.keys(nube.porCodigo).length > 0;
    const soloCambios = hayCopia && previo && sello && sello > previo;
    const col = cloud.db.collection("inventario");
    (soloCambios ? col.where("actualizado", ">", previo).get() : col.get()).then((snap) => {
      const porCodigo = soloCambios ? { ...nube.porCodigo } : {};
      snap.forEach((doc) => {
        const v = doc.data() || {};
        const k = norm(v.cod || doc.id);
        if (!k) return;
        const r = registro({ ...(porCodigo[k] || {}), ...v }, k);
        // Un agotado conserva dónde estaba, pero ya sin nada en ningún estante
        if (Number(v.exist) === 0) r.sitios = r.sitios.map((s) => ({ ...s, exist: 0 }));
        porCodigo[k] = r;
      });
      nube.porCodigo = porCodigo;
      nube.estado.origen = "miportal";
      nube.estado.actualizado = sello || nube.estado.actualizado;
      nube.estado.sello = sello || "";
      recalcActivo();
      conexion = { conectado: true, error: "" };
      guardar(CLAVE_NUBE, nube);
      window.NUCLEO?.marcar("inventario", "ok");
      repintar();
    }).catch((err) => {
      conexion = { conectado: false, error: err && err.code ? err.code : "error" };
      console.error("[Inventario] leer:", err);
      repintar();
    }).finally(() => { bajando = false; });
  }

  function suscribir() {
    if (!(cloud.enabled && cloud.db)) {
      console.log("[Inventario] Sin nube: se usa lo ultimo que quedo en este navegador.");
      return;
    }
    // Esperar a leer la copia local de IndexedDB antes de consultar la nube,
    // para evitar bajar 5.000 documentos innecesariamente en cada recarga.
    idbListo.then(() => {
      cloud.db.collection("inventario_meta").doc("estado").onSnapshot((doc) => {
        const v = doc.exists ? doc.data() : null;
        const sello = (v && v.actualizado) || "";
        const hayCopia = nubeCount > 0;
        conexion = { conectado: true, error: "" };
        if (!hayCopia || (sello && sello !== nube.estado.sello)) bajarColeccion(sello);
        else repintar();
      }, (err) => {
        conexion = { conectado: false, error: err && err.code ? err.code : "error" };
        console.error("[Inventario] meta:", err);
        if (!nubeCount && err && err.code !== "resource-exhausted") bajarColeccion("");
        repintar();
      });
    });
  }

  return {
    de, norm, frescura, diasDesdeActualizacion, suscribir, cargarLocal, olvidarLocal, subirNube,
    // O(1): sin Object.keys() en cada consulta
    get cargado() { return (activoCache === local ? localCount : nubeCount) > 0; },
    get estado() { const n = activoCache === local ? localCount : nubeCount; return { ...activoCache.estado, ...conexion, articulos: n }; },
    get todo() { return activoCache.porCodigo; },
    get fuente() { const n = activoCache === local ? localCount : nubeCount; return n > 0 ? (activoCache === local ? "archivo" : "nube") : ""; },
  };
})();
