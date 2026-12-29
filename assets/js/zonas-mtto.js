// ============================================================================
//  COBERTURA DE MANTENIMIENTO POR ZONAS / ESTACIONES + ALISTAMIENTO FRACTTAL
// ============================================================================
//  Responde en segundos por cada equipo:
//    - Qué zonas / estaciones / ejes YA fueron atacados (con fecha, técnico y detalle)
//    - Qué zonas tienen pendientes o cosas por revisar ("en el eje X falta revisar...")
//    - Qué zonas / áreas aún NO se han atacado (sin registro)
//    - Qué tan listo está el equipo (activos, sub-equipos, repuestos, manuales)
//      para cargarlo a Fracttal, con exportación directa a CSV.
//
//  Unifica automáticamente:
//    1. Registro propio de zonas (guardado en localStorage + Firebase datos/zonas_mtto_v1)
//    2. Inspecciones detalladas (INSPECCIONES_REGISTRO + nube)
//    3. Registro diario / reportes de turno (MTTO_STORE)
//    4. Pendientes abiertos (PENDIENTES)
//    5. Cambios de piezas (CAMBIOS_PIEZAS)
// ============================================================================

(function () {
  const N = window.NUCLEO;
  const esc = N ? N.esc : (v) => String(v ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const ic = (n, c) => (window.IC ? window.IC(n, c) : "");
  const plano = (t) => String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const hoyISO = () => (N ? N.hoy() : new Date().toISOString().slice(0, 10));
  const fmtCorta = (f) => (N && f ? N.fmt.corta(f) : f || "—");
  const diasEntre = (a, b) => {
    if (!a || !b) return null;
    try {
      return Math.round((new Date(b + "T12:00:00Z") - new Date(a + "T12:00:00Z")) / 864e5);
    } catch { return null; }
  };

  const LS_KEY = "mtto_zonas_v1";
  const DOC_ID = "zonas_mtto_v1";

  // Estado persistente:
  // {
  //   customZones: { [machineKey]: [ { id, nombre, desc } ] },
  //   logs: [ { id, eqKey, eqNombre, zona, fecha, estado: "atacada"|"pendiente", quien, hecho, pendiente, repuestos, createdAt } ]
  // }
  let store = cargarLocal();
  let nubeSuscrita = false;
  const cacheAnalisis = new Map();
  let cacheResumen = null;
  let cacheIndices = null;
  let cacheIndicesStamp = "";

  function stampDatos() {
    const regLen = window.MTTO_STORE ? window.MTTO_STORE.registros().length : 0;
    const inspLen = (typeof inspecciones !== "undefined" && Array.isArray(inspecciones))
      ? inspecciones.length
      : (window.INSPECCIONES_REGISTRO ? window.INSPECCIONES_REGISTRO.length : 0);
    const pendLen = window.PENDIENTES ? window.PENDIENTES.abiertos().length : 0;
    return `${store.logs.length}:${Object.keys(store.customZones).length}:${regLen}:${inspLen}:${pendLen}`;
  }

  function limpiarCache() {
    cacheAnalisis.clear();
    cacheResumen = null;
    cacheIndices = null;
    cacheIndicesStamp = "";
  }

  function obtenerIndices() {
    const st = stampDatos();
    if (cacheIndices && cacheIndicesStamp === st) return cacheIndices;
    cacheAnalisis.clear();
    cacheResumen = null;

    const addTo = (map, k, item) => {
      if (!k) return;
      let arr = map.get(k);
      if (!arr) { arr = []; map.set(k, arr); }
      arr.push(item);
    };

    // Catálogo MTTO por ficha y por nombre plano
    const cat = (window.MTTO && window.MTTO.catalogo && window.MTTO.catalogo.equipos) || [];
    const catPorFi = new Map();
    const catPorPlano = new Map();
    for (let i = 0; i < cat.length; i++) {
      const e = cat[i];
      if (e.fi) addTo(catPorFi, e.fi, e.eq);
      if (e.eq) addTo(catPorPlano, plano(e.eq), e.eq);
    }

    // Logs explícitos
    const logsPorKey = new Map();
    const logsPorPlano = new Map();
    for (let i = 0; i < store.logs.length; i++) {
      const l = store.logs[i];
      if (!l) continue;
      if (l.eqKey) addTo(logsPorKey, l.eqKey, l);
      if (l.eqNombre) addTo(logsPorPlano, plano(l.eqNombre), l);
    }

    // Inspecciones
    const todasInsp = (typeof inspecciones !== "undefined" && Array.isArray(inspecciones))
      ? inspecciones
      : (window.INSPECCIONES_REGISTRO || []);
    const inspPorEq = new Map();
    const inspPorPlano = new Map();
    for (let i = 0; i < todasInsp.length; i++) {
      const it = todasInsp[i];
      if (!it || !it.eq) continue;
      addTo(inspPorEq, it.eq, it);
      addTo(inspPorPlano, plano(it.eq), it);
    }

    // Registros diarios (1 pasada en lugar de 348 pasadas!)
    const regsPorEq = new Map();
    const regsPorPlano = new Map();
    const todosRegs = window.MTTO_STORE ? window.MTTO_STORE.registros() : [];
    for (let i = 0; i < todosRegs.length; i++) {
      const r = todosRegs[i];
      if (!r || r.borrado || !r.eq) continue;
      addTo(regsPorEq, r.eq, r);
      addTo(regsPorPlano, plano(r.eq), r);
    }

    // Pendientes abiertos
    const pendsPorFi = new Map();
    const pendsPorEq = new Map();
    const pendsPorPlano = new Map();
    const todosPends = window.PENDIENTES ? window.PENDIENTES.abiertos() : [];
    for (let i = 0; i < todosPends.length; i++) {
      const p = todosPends[i];
      if (!p) continue;
      if (p.fichaId) addTo(pendsPorFi, p.fichaId, p);
      const eq = p.eqTxt || p.eq;
      if (eq) {
        addTo(pendsPorEq, eq, p);
        addTo(pendsPorPlano, plano(eq), p);
      }
    }

    cacheIndices = { catPorFi, catPorPlano, logsPorKey, logsPorPlano, inspPorEq, inspPorPlano, regsPorEq, regsPorPlano, pendsPorFi, pendsPorEq, pendsPorPlano };
    cacheIndicesStamp = st;
    return cacheIndices;
  }

  function cargarLocal() {
    try {
      const raw = JSON.parse(localStorage.getItem(LS_KEY) || "null");
      if (raw && typeof raw === "object") {
        return {
          customZones: raw.customZones && typeof raw.customZones === "object" ? raw.customZones : {},
          logs: Array.isArray(raw.logs) ? raw.logs : []
        };
      }
    } catch {}
    return { customZones: {}, logs: [] };
  }

  function guardarStore() {
    limpiarCache();
    try { localStorage.setItem(LS_KEY, JSON.stringify(store)); } catch {}
    if (window.CLOUD && window.CLOUD.enabled && window.CLOUD.db) {
      window.CLOUD.db.collection("datos").doc(DOC_ID).set({
        customZones: store.customZones,
        logs: store.logs,
        updatedAt: new Date().toISOString()
      }, { merge: true }).catch((e) => console.warn("[Zonas] error guardando en nube:", e));
    }
  }

  function suscribirNube() {
    if (nubeSuscrita || !window.CLOUD || !window.CLOUD.enabled || !window.CLOUD.db) return;
    nubeSuscrita = true;
    window.CLOUD.db.collection("datos").doc(DOC_ID).onSnapshot((snap) => {
      if (!snap.exists) return;
      const d = snap.data() || {};
      const remoteLogs = Array.isArray(d.logs) ? d.logs : [];
      const remoteZones = d.customZones && typeof d.customZones === "object" ? d.customZones : {};
      // Merge sin perder registros locales recientes
      const byId = new Map();
      [...store.logs, ...remoteLogs].forEach((l) => { if (l && l.id) byId.set(l.id, l); });
      const mergedZones = { ...store.customZones };
      Object.entries(remoteZones).forEach(([k, arr]) => {
        const cur = Array.isArray(mergedZones[k]) ? mergedZones[k] : [];
        const zMap = new Map(cur.map((z) => [z.id || plano(z.nombre), z]));
        (Array.isArray(arr) ? arr : []).forEach((z) => { if (z && z.nombre) zMap.set(z.id || plano(z.nombre), z); });
        mergedZones[k] = [...zMap.values()];
      });
      store = { customZones: mergedZones, logs: [...byId.values()] };
      limpiarCache();
      try { localStorage.setItem(LS_KEY, JSON.stringify(store)); } catch {}
      refrescarVistas();
    }, (e) => console.warn("[Zonas] snapshot:", e));
  }

  // --------------------------------------------------- plantillas de zonas
  const PLANTILLAS = {
    blistera: [
      { id: "formado", nombre: "Estación de formado", kw: /\bformad|termoform|precalent|molde.*form|soplad/ },
      { id: "sellado", nombre: "Estación de sellado", kw: /\bsellad|filtracion|tunel de calef|placa.*sell|rodillo.*sell|mordaza/ },
      { id: "troquel", nombre: "Estación de troquel y corte", kw: /\btroquel|corte|cuchilla|punzon|matriz|perforac/ },
      { id: "avance", nombre: "Sistema de avance e indexado", kw: /\bavance|indexad|pinza|traccion|arrastre|paso|enhebr|transporte/ },
      { id: "alimentacion", nombre: "Alimentación y tolva", kw: /\baliment|tolva|cepillo|canal|guia|camara.*vision|cargador/ },
      { id: "ejes", nombre: "Ejes, levas y transmisión", kw: /\beje|leva|seguidor|esparrago|plancha|correa|cadena|reductor|rodamiento.*lineal|bujes/ },
      { id: "codificado", nombre: "Codificado y empaque", kw: /\bcodific|lote|impres|grabado|estuch|banda.*salida/ },
      { id: "neumatica", nombre: "Neumática, vacío y calefacción", kw: /\bneumat|vacio|cilindro|electrovalv|valvula|racor|manguera|resistencia|pt100|termocupla/ },
      { id: "electrico", nombre: "Eléctrico, sensores y HMI", kw: /\bsensor|fotocelda|reflector|palpador|plc|hmi|variador|switch|contactor|cable|fusible|motor/ }
    ],
    encapsuladora: [
      { id: "alimentacion", nombre: "Alimentación y orientación", kw: /\baliment|\borienta[cd]|\btolva|\bcargador|\bhorquilla|\bdedo|\bmaga[cz]|re[cs]tificador|\bcapsulas? vacia|ingresando capsula/ },
      { id: "vacio", nombre: "Separación por vacío", kw: /\bvacio|\bseparac|\bsuccion/ },
      { id: "dosificacion", nombre: "Dosificación (tamping / disco)", kw: /\bdosific|\btamping|\bdisco|\bpunzon|\bpolvo|\bpeso(?! y sin| si)|\bllenado|\braspador|\bslitget|\bmicrogran/ },
      { id: "rechazo", nombre: "Estación de rechazo", kw: /\brechaz|\bdescart|\bno conforme|\bbotador|\beyector|sin abrir|sin separar/ },
      { id: "cierre", nombre: "Estación de cierre", kw: /\bcierre|\bcapsulas? (?:larga|abierta)|\blongitud de capsula|\bdomos?\b/ },
      { id: "descarga", nombre: "Descarga y limpieza de moldes", kw: /\bdescarga|\bsoplado|\bcepillo|\bcolector|\brecolector|\bcaptador|\bexpuls|\bexpusor|\bsobrecarga|\bestacion 1[012]\b|\blimpiezas? de (?:segmento|molde|capsula)|\bsistema de limpieza/ },
      { id: "torreta", nombre: "Torreta, ejes y levas", kw: /\btorreta|\btorre\b|\bmolde|\bsegmento|\bejes?\b|\blevas?\b|\bindexad|\brodamiento|\btransmision|\bslaider|\bsline/ },
      { id: "electrico", nombre: "Eléctrico, sensores y HMI", kw: /\bsensor|\bplc|\bhmi|\bvariador|\btablero|\bcables?\b|\bswitch|\bmotor|\bconector|\btomacorriente|\bcomunicacion|\bpresostat/ },
      { id: "elevador", nombre: "Elevador de producto (columna)", solo: ["17333005"], kw: /\belevador|\bcolumna/ }
    ],
    tableteadora: [
      { id: "fillomatic", nombre: "Alimentador / Fill-O-Matic", kw: /\bfill|aliment|cargador|pinon|piñon|fusible mecanico|tolva/ },
      { id: "torreta", nombre: "Torreta, punzones y matrices", kw: /\btorreta|punzon|matriz|dado|leva|guia/ },
      { id: "compresion", nombre: "Rodillos de compresión", kw: /\bcompresion|precompresion|rodillo|presion|dureza|peso/ },
      { id: "descarga", nombre: "Descarga y desempolvado", kw: /\bdescarga|rasqueta|rampa|desempolv|detector/ },
      { id: "transmision", nombre: "Ejes, transmisión y lubricación", kw: /\beje|transmision|motor|correa|lubricac|aceite|rodamiento/ },
      { id: "electrico", nombre: "Eléctrico, sensores y HMI", kw: /\bsensor|plc|hmi|variador|puerta|seguridad|tablero/ }
    ],
    ensobradora: [
      { id: "dosificacion", nombre: "Dosificación y llenado", kw: /\bdosific|llenado|tolva|boquilla|piston|sinfin/ },
      { id: "sellado", nombre: "Sellado vertical y horizontal", kw: /\bsellad|mordaza|resistencia|termocupla|pt100|calefacc|temperatura/ },
      { id: "corte", nombre: "Bloque de corte y cuchillas", kw: /\bcorte|cuchilla|troquel|afilado|limpiador/ },
      { id: "arrastre", nombre: "Arrastre, bobina y tracción", kw: /\barrastre|bobina|film|laminad|rodillo|traccion|banda|correa/ },
      { id: "mecanica", nombre: "Ejes, levas y mecánica", kw: /\beje|leva|rodamiento|buje|resorte|cadena|tornill/ },
      { id: "electrico", nombre: "Eléctrico, sensores y neumática", kw: /\bsensor|fotocelda|cilindro|valvula|hmi|variador|cable/ }
    ],
    recubridor: [
      { id: "camara", nombre: "Bombo / Cámara y sellos", kw: /\bbombo|camara|puerta|sello|bafle|tambor/ },
      { id: "aspersion", nombre: "Pistolas y aspersión", kw: /\bpistola|boquilla|aspers|bomba|manguera/ },
      { id: "captador", nombre: "Captador de polvo y filtros", kw: /\bcaptador|filtro|manga|cartucho|merma|polvo/ },
      { id: "aire", nombre: "Manejadora de aire y calefacción", kw: /\bmanejadora|aire|ventilador|blower|vapor|calefacc|damper/ },
      { id: "transmision", nombre: "Transmisión, motor y ejes", kw: /\bmotor|eje|chumacera|correa|rodamiento|reductor/ },
      { id: "instrumentacion", nombre: "Instrumentación y control", kw: /\bsensor|pt100|presion|valvula|plc|hmi|tablero/ }
    ],
    general: [
      { id: "proceso", nombre: "Estación principal de proceso", kw: /\bestacion|cabezal|camara|agitador|campana|dosific|sellad|corte|formad|troquel/ },
      { id: "mecanica", nombre: "Ejes, transmisión y rodamientos", kw: /\beje|rodamiento|chumacera|cuna|cuña|correa|cadena|leva|buje|resorte|motor|reductor/ },
      { id: "neumatica", nombre: "Neumática / Hidráulica / Vacío", kw: /\bneumat|vacio|cilindro|valvula|racor|manguera|bomba|sello|empaque/ },
      { id: "filtros", nombre: "Filtros, limpieza y seguridad", kw: /\bfiltro|captador|merma|limpieza|guarda|puerta|seguridad/ },
      { id: "electrico", nombre: "Eléctrico, sensores y control", kw: /\bsensor|fotocelda|plc|hmi|variador|contactor|switch|cable|resistencia|pt100|tablero/ }
    ]
  };

  function detectarFamilia(m) {
    const txt = plano([m.name, m.model, m.area, (m.searchAliases || []).join(" ")].join(" "));
    if (/blist|uhlmann|integra\s*320|marchesini.*blist/.test(txt)) return "blistera";
    if (/encapsul|njp|gkf|zanasi|llenadora.*capsul/.test(txt)) return "encapsuladora";
    if (/tablet|fette|rimek|korsch|comprim/.test(txt)) return "tableteadora";
    if (/ensobrad|schmucker|ms\s*235|estuchad|colimatic|marzio|sachet|stick/.test(txt)) return "ensobradora";
    if (/recubr|lecho fluido|huttlin|glatt|r400|r200|bombo|granulad|captador/.test(txt)) return "recubridor";
    return "general";
  }

  function claveEquipo(m) {
    const ePlan = typeof equipoDeMachine === "function" ? equipoDeMachine(m) : null;
    return (ePlan && ePlan.c) || m.equipoCod || m.id;
  }

  function nombresRegistroDe(m, idx) {
    const ix = idx || obtenerIndices();
    const porFi = ix.catPorFi.get(m.id);
    if (porFi && porFi.length) return porFi;
    const out = [];
    const n1 = plano(m.model || "");
    const n2 = plano(m.name || "");
    if (n1 && ix.catPorPlano.has(n1)) out.push(...ix.catPorPlano.get(n1));
    if (n2 && n2 !== n1 && ix.catPorPlano.has(n2)) out.push(...ix.catPorPlano.get(n2));
    return out;
  }

  function zonasBaseDe(m) {
    const fam = detectarFamilia(m);
    const key = claveEquipo(m);
    // "solo": zona propia de algunos equipos de la familia, no de todos.
    const base = (PLANTILLAS[fam] || PLANTILLAS.general)
      .filter((z) => !z.solo || z.solo.includes(String(key)))
      .map((z) => ({ ...z, origen: "plantilla" }));
    const extras = (store.customZones[key] || []).map((z) => ({
      id: z.id || plano(z.nombre).replace(/[^a-z0-9]+/g, "-"),
      nombre: z.nombre,
      desc: z.desc || "",
      kw: new RegExp(plano(z.nombre).split(/\s+/).filter((w) => w.length > 3).map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|") || "$^"),
      origen: "personalizada"
    }));
    const vistas = new Set(base.map((z) => plano(z.nombre)));
    extras.forEach((z) => { if (!vistas.has(plano(z.nombre))) base.push(z); });
    return base;
  }

  function asignarZonasTexto(texto, zonas) {
    const t = plano(texto);
    if (!t) return [];
    const hits = [];
    zonas.forEach((z) => {
      if (z.kw && z.kw.test(t)) hits.push(z.nombre);
    });
    return hits;
  }

  // ------------------------------------------- cálculo unificado por equipo
  function analizarEquipo(m) {
    if (!m) return null;
    const idx = obtenerIndices();
    if (cacheAnalisis.has(m.id)) return cacheAnalisis.get(m.id);
    const key = claveEquipo(m);
    const ePlan = typeof equipoDeMachine === "function" ? equipoDeMachine(m) : null;
    const I = window.IDENTIDAD_MTTO;
    const codigoIdentidad = I.codigoDeFicha(m);
    const registroIdentificado = I.de(codigoIdentidad)?.eq;
    const nombresArr = registroIdentificado ? [registroIdentificado] : nombresRegistroDe(m, idx);
    const aliasEq = new Set([key, m.id, m.model, m.name, ePlan?.c, ePlan?.n, ...nombresArr].filter(Boolean).map(plano));

    const recoger = (byDirect, directKeys, byPlano) => {
      const seen = new Set();
      const res = [];
      for (const dk of directKeys) {
        const arr = dk && byDirect.get(dk);
        if (arr) for (let i = 0; i < arr.length; i++) { const x = arr[i]; if (!seen.has(x)) { seen.add(x); res.push(x); } }
      }
      for (const ak of aliasEq) {
        const arr = byPlano.get(ak);
        if (arr) for (let i = 0; i < arr.length; i++) { const x = arr[i]; if (!seen.has(x)) { seen.add(x); res.push(x); } }
      }
      return res;
    };

    const zonasDef = zonasBaseDe(m);
    const mapa = new Map();
    zonasDef.forEach((z) => {
      mapa.set(z.nombre, {
        id: z.id,
        nombre: z.nombre,
        desc: z.desc || "",
        origen: z.origen,
        estado: "sin_registro", // atacada | pendiente | sin_registro
        ultimaFecha: "",
        diasDesde: null,
        quien: "",
        eventos: [],
        pendientes: [],
        repuestos: new Set()
      });
    });

    function asegurarZona(nombre) {
      if (!mapa.has(nombre)) {
        mapa.set(nombre, {
          id: plano(nombre).replace(/[^a-z0-9]+/g, "-"),
          nombre,
          desc: "",
          origen: "registro",
          estado: "sin_registro",
          ultimaFecha: "",
          diasDesde: null,
          quien: "",
          eventos: [],
          pendientes: [],
          repuestos: new Set()
        });
      }
      return mapa.get(nombre);
    }

    // 1. Logs explícitos de zonas-mtto
    const eqLogs = recoger(idx.logsPorKey, [key], idx.logsPorPlano);
    eqLogs.forEach((l) => {
      const z = asegurarZona(l.zona || "General / Equipo completo");
      z.eventos.push({
        id: l.id,
        fecha: l.fecha || "",
        fuente: "Zona",
        quien: l.quien || "",
        texto: l.hecho || "",
        pendiente: l.pendiente || "",
        estado: l.estado || "atacada",
        repuestos: l.repuestos || "",
        editable: true
      });
      if (l.estado === "pendiente" || (l.pendiente && l.pendiente.trim())) {
        z.pendientes.push({ fecha: l.fecha || "", texto: l.pendiente || l.hecho, fuente: "Zona", id: l.id });
      }
      if (l.repuestos) l.repuestos.split(/[,;]+/).map((x) => x.trim()).filter(Boolean).forEach((r) => z.repuestos.add(r));
    });

    // 2. Inspecciones detalladas (INSPECCIONES_REGISTRO + nube)
    const eqInsp = recoger(idx.inspPorEq, [key], idx.inspPorPlano);
    eqInsp.forEach((i) => {
      const textoCompleto = [i.revisado, i.hallazgos, ...(i.piezas || []).map((p) => p.d)].join(" ");
      const hitZonas = asignarZonasTexto(textoCompleto, zonasDef);
      const targets = hitZonas.length ? hitZonas : [zonasDef[0]?.nombre || "Estación principal de proceso"];
      targets.forEach((zn) => {
        const z = asegurarZona(zn);
        z.eventos.push({
          id: i.id,
          fecha: i.fecha || "",
          fuente: "Inspección",
          quien: i.quien || "",
          texto: i.hallazgos || i.revisado || "",
          estado: i.estado === "abierta" ? "pendiente" : "atacada"
        });
      });
      // Piezas/hallazgos pendientes de la inspección
      if ((i.estado || "abierta") !== "cerrada") {
        (i.piezas || []).forEach((p) => {
          if (p.hecho) return;
          const pz = asignarZonasTexto(p.d || textoCompleto, zonasDef);
          const zt = pz[0] || targets[0];
          const z = asegurarZona(zt);
          z.pendientes.push({ fecha: i.fecha || "", texto: p.d, fuente: "Inspección", urgencia: p.urgencia || "media" });
          if (p.cod) z.repuestos.add(`${p.cod}${p.d ? " · " + p.d.slice(0, 40) : ""}`);
        });
      }
    });

    // 3. Registro diario (MTTO_STORE)
    const regs = recoger(idx.regsPorEq, nombresArr, idx.regsPorPlano)
      .filter((r) => I.coincide(codigoIdentidad, r) !== false);
    regs.forEach((r) => {
      const txt = [r.de, r.ac, r.obs].filter(Boolean).join(" · ");
      // MB432 conserva el historial, pero una mención de una pieza no confirma una estación.
      const hitZonas = codigoIdentidad === "17332008"
        ? zonasDef.filter((z) => plano(z.nombre) === plano(r.zona)).map((z) => z.nombre)
        : asignarZonasTexto(txt, zonasDef);
      if (!hitZonas.length) return;
      hitZonas.forEach((zn) => {
        const z = asegurarZona(zn);
        z.eventos.push({
          id: r.id,
          fecha: r.f || "",
          fuente: r.tp === "Preventivo" ? "Preventivo" : "Registro",
          quien: r.tc || r.resp || "",
          texto: txt,
          estado: (r.ef === "Pendiente" || r.frep) ? "pendiente" : "atacada"
        });
        if (r.ef === "Pendiente" || r.frep) {
          z.pendientes.push({ fecha: r.f || "", texto: r.de || txt, fuente: "Registro" });
        }
      });
    });

    // 4. Pendientes abiertos (PENDIENTES)
    const pendsSet = new Set();
    const pends = [];
    const pByFi = idx.pendsPorFi.get(m.id);
    if (pByFi) pByFi.forEach((p) => { if (!pendsSet.has(p)) { pendsSet.add(p); pends.push(p); } });
    if (codigoIdentidad !== "17332008") {
      recoger(idx.pendsPorEq, nombresArr, idx.pendsPorPlano).forEach((p) => { if (!pendsSet.has(p)) { pendsSet.add(p); pends.push(p); } });
    }
    pends.forEach((p) => {
      // Los de inspección ya entraron pieza por pieza, en su zona, en el paso 2.
      if (p.origen === "inspeccion") return;
      const txt = p.titulo || p.de || p.desc || "";
      const hitZonas = asignarZonasTexto(txt, zonasDef);
      const zn = hitZonas[0] || zonasDef[0]?.nombre || "Estación principal de proceso";
      const z = asegurarZona(zn);
      if (!z.pendientes.some((x) => plano(x.texto) === plano(txt))) {
        z.pendientes.push({ fecha: p.fecha || p.f || "", texto: txt, fuente: "Pendiente" });
      }
    });

    // Consolidar estado por zona
    const hoy = hoyISO();
    const zonas = [...mapa.values()].map((z) => {
      z.eventos.sort((a, b) => String(b.fecha).localeCompare(String(a.fecha)));
      const ultimo = z.eventos[0];
      z.ultimaFecha = ultimo ? ultimo.fecha : "";
      z.diasDesde = z.ultimaFecha ? diasEntre(z.ultimaFecha, hoy) : null;
      z.quien = ultimo ? ultimo.quien : "";
      if (z.pendientes.length > 0) z.estado = "pendiente";
      else if (z.eventos.length > 0) z.estado = "atacada";
      else z.estado = "sin_registro";
      z.repuestosArr = [...z.repuestos];
      return z;
    });

    const atacadas = zonas.filter((z) => z.estado === "atacada").length;
    const conPendiente = zonas.filter((z) => z.estado === "pendiente").length;
    const sinRegistro = zonas.filter((z) => z.estado === "sin_registro").length;
    const cubiertas = atacadas + conPendiente;
    const pct = zonas.length ? Math.round((cubiertas / zonas.length) * 100) : 0;

    // Repuestos unificados
    const repPlan = (ePlan && Array.isArray(ePlan.r)) ? ePlan.r : [];
    const repManual = Array.isArray(m.spareParts) ? m.spareParts : [];
    const totalRepuestos = repPlan.length + repManual.length;

    // Manuales / docs
    const docs = Array.isArray(m.documents) ? m.documents : [];
    const tieneManual = docs.some((d) => d.file || (d.status && !/pendiente/i.test(d.status))) || (m.manual && !/pendiente/i.test(m.manual));

    // Alistamiento Fracttal (6 criterios)
    const checks = [
      { id: "codigo", label: "Código de activo", ok: !!(ePlan?.c || m.equipoCod) },
      { id: "ficha", label: "Datos técnicos", ok: !!(m.technicalData && Object.values(m.technicalData).filter(Boolean).length >= 3) },
      { id: "zonas", label: "Zonas / Sub-equipos", ok: cubiertas > 0 },
      { id: "repuestos", label: "Repuestos / BOM", ok: totalRepuestos > 0 },
      { id: "manual", label: "Manual / Planos", ok: !!tieneManual },
      { id: "historial", label: "Historial con fecha", ok: regs.length > 0 || eqInsp.length > 0 || eqLogs.length > 0 }
    ];
    const fracttalPct = Math.round((checks.filter((c) => c.ok).length / checks.length) * 100);

    const resultado = {
      machine: m,
      key,
      ePlan,
      familia: detectarFamilia(m),
      zonas,
      resumen: { total: zonas.length, atacadas, conPendiente, sinRegistro, cubiertas, pct },
      repuestos: { plan: repPlan, manual: repManual, total: totalRepuestos },
      tieneManual,
      fracttal: { pct: fracttalPct, checks, faltantes: checks.filter((c) => !c.ok).map((c) => c.label) },
      totalEventos: zonas.reduce((acc, z) => acc + z.eventos.length, 0)
    };
    cacheAnalisis.set(m.id, resultado);
    return resultado;
  }

  // ----------------------------------------- exportación CSV para Fracttal
  function csvCell(v) {
    const s = String(v ?? "").replace(/\r?\n/g, " ").trim();
    return /[",;\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  }

  function descargarCSV(nombre, headers, rows) {
    const bom = "\uFEFF";
    const contenido = bom + [headers.map(csvCell).join(","), ...rows.map((r) => r.map(csvCell).join(","))].join("\n");
    const blob = new Blob([contenido], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = nombre;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    window.UX_TOAST?.(`Descargado ${nombre} (${rows.length} filas)`);
  }

  function exportarFracttalEquipo(m, tipo = "todo") {
    const a = analizarEquipo(m);
    if (!a) return;
    const slug = plano(m.model || m.name || m.id).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const fecha = hoyISO();

    if (tipo === "activos" || tipo === "todo") {
      const headers = ["Codigo_Activo", "Nombre_Equipo", "Sede_Ubicacion", "Centro_Costo", "Criticidad", "Fabricante", "Modelo", "Serie", "Sub_Equipo_Zona", "Estado_Zona", "Ultima_Intervencion", "Pendientes_Zona"];
      const rows = a.zonas.map((z) => [
        a.key, m.name || m.model, m.location || a.ePlan?.u || "", a.ePlan?.cc || m.area || "",
        m.criticality || "Media", m.technicalData?.manufacturer || "", m.model || "", m.technicalData?.serialNumber || "",
        z.nombre,
        z.estado === "atacada" ? "Atacada OK" : z.estado === "pendiente" ? "Con pendiente" : "Falta atacar",
        z.ultimaFecha || "Sin registro",
        z.pendientes.map((p) => p.texto).join(" | ")
      ]);
      descargarCSV(`fracttal-activos-${slug}-${fecha}.csv`, headers, rows);
    }

    if (tipo === "repuestos") {
      const headers = ["Codigo_Activo", "Nombre_Equipo", "Estacion_Sistema", "Origen", "Codigo_Almacen", "Descripcion_Repuesto", "Cantidad", "Frecuencia", "Ultima_Ejecucion", "Existencia_Almacen", "Ubicacion_Almacen"];
      const inv = window.INVENTARIO;
      const rows = [];
      a.repuestos.plan.forEach((r) => {
        const codR = r.cod || r.c || "";
        const ex = inv && inv.cargado && codR ? (inv.de(inv.norm(codR))?.exist ?? r.e ?? "") : (r.e ?? "");
        rows.push([a.key, m.name || m.model, r.s || "", "Plan DMM-179", codR, r.d || r.n || "", r.q || 1, r.xls?.f || r.f || "", r.xls?.ej || r.u || "", ex, r.ub || ""]);
      });
      a.repuestos.manual.forEach((r) => {
        rows.push([a.key, m.name || m.model, r.system || "", "Manual", r.code || r.partNumber || "", r.name || r.description || "", r.qty || 1, r.interval || "", "", "", ""]);
      });
      descargarCSV(`fracttal-repuestos-${slug}-${fecha}.csv`, headers, rows);
    }
  }

  function exportarFracttalPlanta(tipo = "activos") {
    const lista = obtenerEquiposRelevantes();
    const fecha = hoyISO();
    if (tipo === "activos") {
      const headers = ["Codigo_Activo", "Nombre_Equipo", "Sede", "Centro_Costo", "Criticidad", "Sub_Equipo_Zona", "Estado_Zona", "Ultima_Intervencion", "Pendientes", "Alistamiento_Fracttal_Pct"];
      const rows = [];
      lista.forEach((a) => {
        a.zonas.forEach((z) => {
          rows.push([
            a.key, a.machine.name || a.machine.model, a.machine.location || a.ePlan?.u || "", a.ePlan?.cc || a.machine.area || "",
            a.machine.criticality || "Media", z.nombre,
            z.estado === "atacada" ? "Atacada OK" : z.estado === "pendiente" ? "Con pendiente" : "Falta atacar",
            z.ultimaFecha || "", z.pendientes.map((p) => p.texto).join(" | "), a.fracttal.pct
          ]);
        });
      });
      descargarCSV(`fracttal-planta-activos-zonas-${fecha}.csv`, headers, rows);
    } else if (tipo === "repuestos") {
      const headers = ["Codigo_Activo", "Nombre_Equipo", "Estacion_Sistema", "Origen", "Codigo_Almacen", "Descripcion", "Cantidad", "Frecuencia", "Ultima_Ejecucion", "Existencia", "Ubicacion_Almacen"];
      const rows = [];
      lista.forEach((a) => {
        a.repuestos.plan.forEach((r) => rows.push([a.key, a.machine.name || a.machine.model, r.s || "", "Plan", r.cod || r.c || "", r.d || r.n || "", r.q || 1, r.xls?.f || r.f || "", r.xls?.ej || r.u || "", r.e ?? "", r.ub || ""]));
        a.repuestos.manual.forEach((r) => rows.push([a.key, a.machine.name || a.machine.model, r.system || "", "Manual", r.code || r.partNumber || "", r.name || r.description || "", r.qty || 1, r.interval || "", "", "", ""]));
      });
      descargarCSV(`fracttal-planta-repuestos-bom-${fecha}.csv`, headers, rows);
    } else if (tipo === "pendientes") {
      const headers = ["Codigo_Activo", "Nombre_Equipo", "Zona_SubEquipo", "Fecha", "Fuente", "Pendiente_Por_Revisar"];
      const rows = [];
      lista.forEach((a) => {
        a.zonas.forEach((z) => {
          z.pendientes.forEach((p) => rows.push([a.key, a.machine.name || a.machine.model, z.nombre, p.fecha || "", p.fuente || "", p.texto || ""]));
        });
      });
      descargarCSV(`fracttal-planta-pendientes-zonas-${fecha}.csv`, headers, rows);
    }
  }

  // ------------------------------------------------ render dentro de ficha
  const filtroFicha = { estado: "todas", abierta: new Set() };

  function renderEnFicha(machine) {
    const a = analizarEquipo(machine);
    if (!a) return "";
    const { resumen, zonas, fracttal, repuestos } = a;
    const filtradas = zonas.filter((z) => filtroFicha.estado === "todas" || z.estado === filtroFicha.estado);

    const estadoBadge = (e) => {
      if (e === "atacada") return `<span class="zm-badge zm-badge--ok"><i></i>Atacada</span>`;
      if (e === "pendiente") return `<span class="zm-badge zm-badge--warn"><i></i>Por revisar</span>`;
      return `<span class="zm-badge zm-badge--idle"><i></i>Falta atacar</span>`;
    };

    return `
      <section class="zm-box" data-zm-machine="${esc(machine.id)}">
        <div class="zm-head">
          <div>
            <p class="zm-eyebrow">Mapa de zonas intervenidas · ${esc(a.familia)}</p>
            <h3 class="zm-title">¿Dónde hemos hecho mantenimiento en ${esc(machine.model || machine.name)}?</h3>
            <p class="zm-sub">
              <strong>${resumen.atacadas}</strong> atacadas OK ·
              <strong>${resumen.conPendiente}</strong> con pendiente por revisar ·
              <strong>${resumen.sinRegistro}</strong> sin intervención registrada
            </p>
          </div>
          <div class="zm-head-acts">
            <button type="button" class="ux-btn ux-btn--primary ux-btn--sm" data-zm-act="nueva" data-mid="${esc(machine.id)}">${ic("mas")}Registrar zona</button>
            <button type="button" class="ux-btn ux-btn--sm" data-zm-act="addzona" data-mid="${esc(machine.id)}">+ Zona / Eje</button>
            <button type="button" class="ux-btn ux-btn--sm" data-zm-act="exp-activos" data-mid="${esc(machine.id)}" title="Exportar activos y zonas para Fracttal">${ic("descargar")}Fracttal CSV</button>
          </div>
        </div>

        <div class="zm-progress">
          <div class="zm-progress__bar">
            <span class="zm-progress__ok" style="width:${resumen.total ? (resumen.atacadas / resumen.total) * 100 : 0}%"></span>
            <span class="zm-progress__warn" style="width:${resumen.total ? (resumen.conPendiente / resumen.total) * 100 : 0}%"></span>
          </div>
          <span class="zm-progress__pct"><strong>${resumen.pct}%</strong> de zonas tocadas (${resumen.cubiertas}/${resumen.total})</span>
        </div>

        <div class="zm-filters">
          <button type="button" class="zm-chip ${filtroFicha.estado === "todas" ? "is-on" : ""}" data-zm-filter="todas">Todas (${resumen.total})</button>
          <button type="button" class="zm-chip ${filtroFicha.estado === "atacada" ? "is-on" : ""}" data-zm-filter="atacada">Atacadas (${resumen.atacadas})</button>
          <button type="button" class="zm-chip ${filtroFicha.estado === "pendiente" ? "is-on" : ""}" data-zm-filter="pendiente">Por revisar (${resumen.conPendiente})</button>
          <button type="button" class="zm-chip ${filtroFicha.estado === "sin_registro" ? "is-on" : ""}" data-zm-filter="sin_registro">Falta atacar (${resumen.sinRegistro})</button>
        </div>

        <div class="zm-grid">
          ${filtradas.map((z) => {
            const openKey = `${machine.id}::${z.nombre}`;
            const isOpen = filtroFicha.abierta.has(openKey);
            const ult = z.eventos[0];
            return `
              <article class="zm-card zm-card--${z.estado} ${isOpen ? "is-open" : ""}">
                <div class="zm-card__top" data-zm-toggle="${esc(openKey)}">
                  <div class="zm-card__title">
                    <h4>${esc(z.nombre)}</h4>
                    ${estadoBadge(z.estado)}
                  </div>
                  <div class="zm-card__meta">
                    ${z.ultimaFecha
                      ? `<span>Último mtto: <strong>${esc(fmtCorta(z.ultimaFecha))}</strong>${z.diasDesde !== null ? ` (hace ${z.diasDesde} d)` : ""}</span>`
                      : `<span class="zm-mute">Sin intervención registrada — pendiente por atacar</span>`}
                    ${z.quien ? `<span>· ${esc(z.quien)}</span>` : ""}
                  </div>
                </div>

                ${z.pendientes.length ? `
                  <div class="zm-pend-list">
                    ${z.pendientes.slice(0, 2).map((p) => `
                      <div class="zm-pend-item">
                        <span class="zm-pend-dot">!</span>
                        <span><strong>Falta revisar:</strong> ${esc(p.texto)}${p.fecha ? ` <small>(${esc(fmtCorta(p.fecha))})</small>` : ""}</span>
                      </div>
                    `).join("")}
                  </div>
                ` : ""}

                ${ult && !isOpen ? `<p class="zm-card__excerpt">${esc(ult.texto.slice(0, 140))}${ult.texto.length > 140 ? "…" : ""}</p>` : ""}

                <div class="zm-card__foot">
                  <span class="zm-count">${z.eventos.length} ${z.eventos.length === 1 ? "evento" : "eventos"}${z.repuestosArr.length ? ` · ${z.repuestosArr.length} repuesto(s)` : ""}</span>
                  <div class="zm-card__btns">
                    <button type="button" class="zm-link" data-zm-act="nueva" data-mid="${esc(machine.id)}" data-zona="${esc(z.nombre)}">+ Anotar</button>
                    ${z.eventos.length ? `<button type="button" class="zm-link" data-zm-toggle="${esc(openKey)}">${isOpen ? "Ocultar" : "Ver historial"}</button>` : ""}
                  </div>
                </div>

                ${isOpen && z.eventos.length ? `
                  <div class="zm-timeline">
                    ${z.eventos.slice(0, 8).map((ev) => `
                      <div class="zm-ev">
                        <div class="zm-ev__head">
                          <span class="zm-ev__fecha">${esc(fmtCorta(ev.fecha))}</span>
                          <span class="zm-ev__src">${esc(ev.fuente)}</span>
                          ${ev.quien ? `<span class="zm-ev__who">${esc(ev.quien)}</span>` : ""}
                        </div>
                        <p class="zm-ev__txt">${esc(ev.texto)}</p>
                        ${ev.pendiente ? `<p class="zm-ev__pend">⚠ Pendiente: ${esc(ev.pendiente)}</p>` : ""}
                        ${ev.repuestos ? `<p class="zm-ev__rep">Repuestos: ${esc(ev.repuestos)}</p>` : ""}
                      </div>
                    `).join("")}
                  </div>
                ` : ""}
              </article>
            `;
          }).join("")}
        </div>

        <div class="zm-fracttal">
          <div class="zm-fracttal__head">
            <div>
              <strong>Alistamiento para Fracttal · ${fracttal.pct}%</strong>
              <span class="zm-mute"> · ${repuestos.total} repuestos documentados · ${a.tieneManual ? "Manual vinculado" : "Manual pendiente"}</span>
            </div>
            <div class="zm-fracttal__acts">
              <button type="button" class="ux-btn ux-btn--sm" data-zm-act="exp-repuestos" data-mid="${esc(machine.id)}">Exportar repuestos (BOM)</button>
            </div>
          </div>
          <div class="zm-fracttal__checks">
            ${fracttal.checks.map((c) => `<span class="zm-check ${c.ok ? "is-ok" : "is-miss"}">${c.ok ? "✓" : "○"} ${esc(c.label)}</span>`).join("")}
          </div>
        </div>
      </section>
    `;
  }

  // Resumen compacto en la tarjeta superior "En planta" de la ficha
  function pintarResumenEnActividad(machineId) {
    const caja = document.getElementById("fichaActividad");
    if (!caja || typeof machines === "undefined") return;
    const m = machines.find((x) => x.id === machineId);
    if (!m) return;
    const a = analizarEquipo(m);
    if (!a) return;
    const prev = caja.querySelector(".zm-strip");
    if (prev) prev.remove();
    const strip = document.createElement("div");
    strip.className = "zm-strip";
    strip.innerHTML = `
      <div class="zm-strip__left">
        <span class="zm-strip__lbl">Cobertura por zonas:</span>
        <strong>${a.resumen.atacadas} atacadas</strong>
        ${a.resumen.conPendiente ? `<span class="zm-pill-w">${a.resumen.conPendiente} por revisar</span>` : ""}
        <span class="zm-mute">${a.resumen.sinRegistro} sin tocar</span>
        <span class="zm-strip__sep">·</span>
        <span class="zm-strip__lbl">Fracttal: <strong>${a.fracttal.pct}%</strong></span>
      </div>
      <button type="button" class="zm-link" data-zm-ir-tab="1">Ver mapa de zonas →</button>
    `;
    const card = caja.querySelector(".fa-card");
    if (card) card.appendChild(strip);
    else caja.appendChild(strip);
  }

  // -------------------------------------- vista global: Mapa de Zonas y Fracttal
  const vistaGlobal = { q: "", filtro: "con_actividad" };

  function obtenerEquiposRelevantes() {
    if (typeof machines === "undefined") return [];
    return machines.map((m) => analizarEquipo(m)).filter(Boolean);
  }

  function renderVistaGlobal() {
    const root = document.getElementById("zonasRoot");
    if (!root) return;
    const todos = obtenerEquiposRelevantes();
    const conActividad = todos.filter((a) => a.resumen.cubiertas > 0 || a.repuestos.total > 0 || a.tieneManual);
    const conPendientes = todos.filter((a) => a.resumen.conPendiente > 0);
    const listosFracttal = todos.filter((a) => a.fracttal.pct >= 80);

    let lista = vistaGlobal.filtro === "con_actividad" ? conActividad
      : vistaGlobal.filtro === "pendientes" ? conPendientes
      : vistaGlobal.filtro === "fracttal" ? listosFracttal
      : todos;

    const q = plano(vistaGlobal.q);
    if (q) {
      const I = window.IDENTIDAD_MTTO;
      const exacto = I.aliasExacto(q);
      lista = lista.filter((a) => exacto
        ? plano(I.codigoDeFicha(a.machine)) === exacto
        : plano([a.machine.name, a.machine.model, a.key, a.machine.area, a.ePlan?.cc, ...(a.machine.searchAliases || [])].join(" ")).includes(q));
    }

    lista.sort((a, b) => (b.resumen.conPendiente - a.resumen.conPendiente) || (b.resumen.cubiertas - a.resumen.cubiertas) || (b.fracttal.pct - a.fracttal.pct));

    const totalZonasAtacadas = todos.reduce((s, a) => s + a.resumen.atacadas, 0);
    const totalZonasPend = todos.reduce((s, a) => s + a.resumen.conPendiente, 0);

    root.innerHTML = `
      <div class="ux-page">
        <div class="ux-head">
          <div class="ux-head__txt">
            <h1 class="ux-title">Mapa de Zonas y Fracttal</h1>
            <p class="ux-sub">Qué zonas hemos atacado por equipo, qué falta revisar con fecha y exportación lista para Fracttal</p>
          </div>
          <div class="ux-head__acts">
            <button type="button" class="ux-btn" data-zm-global="exp-activos">${ic("descargar")}CSV Activos y Zonas</button>
            <button type="button" class="ux-btn" data-zm-global="exp-repuestos">${ic("descargar")}CSV Repuestos (BOM)</button>
            <button type="button" class="ux-btn ux-btn--primary" data-zm-global="exp-pendientes">${ic("descargar")}CSV Pendientes</button>
          </div>
        </div>

        <section class="ux-card">
          <h2 class="ux-card__title">Conciliación de intervenciones en Fracttal</h2>
          <p>Corte del 27/12/2026 · 17 intervenciones revisadas. 11 cerradas técnicamente y 6 abiertas. Sigue pendiente confirmar una OT equivalente para cada intervención.</p>
          <p>El activo identifica el equipo. La solicitud registra el aviso. La OT documenta el trabajo. Registra el resultado técnico y actualiza los folios por separado.</p>
          <p>En una muestra de 24 órdenes, 23 eran solicitudes a Taller Mecanizado. La muestra describe ese flujo de trabajo. El total de correctivos generales sigue por verificar.</p>
          <button type="button" class="ux-btn ux-btn--sm" data-zm-global="correctivo">${ic("mas")}Anotar correctivo</button>
        </section>
        <div class="zm-kpis">
          <div class="zm-kpi"><span>Equipos con documentación / actividad</span><strong>${conActividad.length}</strong><small>de ${todos.length} registrados</small></div>
          <div class="zm-kpi zm-kpi--ok"><span>Zonas atacadas OK</span><strong>${totalZonasAtacadas}</strong><small>con fecha registrada</small></div>
          <div class="zm-kpi zm-kpi--warn"><span>Zonas con pendiente</span><strong>${totalZonasPend}</strong><small>en ${conPendientes.length} equipos</small></div>
          <div class="zm-kpi zm-kpi--accent"><span>Listos para Fracttal (≥80%)</span><strong>${listosFracttal.length}</strong><small>activos + BOM + manual</small></div>
        </div>

        <div class="zm-toolbar">
          <input type="search" class="zm-search" id="zmGlobalSearch" placeholder="Filtrar equipo, código, área o zona…" value="${esc(vistaGlobal.q)}" />
          <div class="zm-filters">
            <button type="button" class="zm-chip ${vistaGlobal.filtro === "con_actividad" ? "is-on" : ""}" data-zm-gfilter="con_actividad">Prioritarios / Activos (${conActividad.length})</button>
            <button type="button" class="zm-chip ${vistaGlobal.filtro === "pendientes" ? "is-on" : ""}" data-zm-gfilter="pendientes">Con pendientes (${conPendientes.length})</button>
            <button type="button" class="zm-chip ${vistaGlobal.filtro === "fracttal" ? "is-on" : ""}" data-zm-gfilter="fracttal">Listos Fracttal (${listosFracttal.length})</button>
            <button type="button" class="zm-chip ${vistaGlobal.filtro === "todos" ? "is-on" : ""}" data-zm-gfilter="todos">Todos (${todos.length})</button>
          </div>
        </div>

        <div class="zm-matrix">
          ${lista.slice(0, 60).map((a) => `
            <article class="zm-mrow">
              <div class="zm-mrow__head">
                <div>
                  <button type="button" class="zm-mrow__name" data-zm-open="${esc(a.machine.id)}">${esc(a.machine.model || a.machine.name)}</button>
                  <span class="zm-mrow__code">${esc(a.key)}</span>
                  <span class="zm-mute">· ${esc(a.machine.area || a.ePlan?.cc || a.ePlan?.u || "")}</span>
                </div>
                <div class="zm-mrow__right">
                  <span class="zm-pill-f">Fracttal ${a.fracttal.pct}%</span>
                  <span class="zm-pill-r">${a.repuestos.total} rep.</span>
                  <button type="button" class="ux-btn ux-btn--sm" data-zm-act="nueva" data-mid="${esc(a.machine.id)}">+ Zona</button>
                </div>
              </div>
              <div class="zm-mrow__zones">
                ${a.zonas.map((z) => `
                  <button type="button" class="zm-zpill zm-zpill--${z.estado}" data-zm-open="${esc(a.machine.id)}" title="${esc(z.nombre)}${z.ultimaFecha ? " · Último: " + fmtCorta(z.ultimaFecha) : " · Falta atacar"}${z.pendientes.length ? " · Pendiente: " + z.pendientes[0].texto : ""}">
                    <i></i><span>${esc(z.nombre)}</span>${z.ultimaFecha ? `<small>${esc(z.ultimaFecha.slice(5))}</small>` : ""}
                  </button>
                `).join("")}
              </div>
            </article>
          `).join("") || `<div class="empty-state"><h3>Sin equipos en este filtro</h3><p>Prueba otra búsqueda o cambia el filtro superior.</p></div>`}
          ${lista.length > 60 ? `<p class="zm-mute" style="text-align:center;padding:12px">Mostrando los primeros 60 de ${lista.length} equipos. Usa el buscador para filtrar uno específico.</p>` : ""}
        </div>
      </div>
    `;
  }

  // ---------------------------------------------------- modal de registro
  function asegurarModal() {
    if (document.getElementById("zmModalBackdrop")) return;
    const div = document.createElement("div");
    div.id = "zmModalBackdrop";
    div.className = "zm-modal-backdrop";
    div.hidden = true;
    div.innerHTML = `
      <div class="zm-modal" role="dialog" aria-modal="true" aria-labelledby="zmModalTitle">
        <div class="zm-modal__head">
          <h3 id="zmModalTitle">Registrar intervención por zona</h3>
          <button type="button" class="zm-modal__close" id="zmModalClose" aria-label="Cerrar">&times;</button>
        </div>
        <form id="zmForm" class="zm-form">
          <input type="hidden" name="mid" />
          <div class="zm-form-row">
            <label>Equipo<input name="eqNombre" readonly /></label>
            <label>Fecha *<input type="date" name="fecha" required /></label>
          </div>
          <div class="zm-form-row">
            <label>Zona / Estación / Eje *
              <select name="zona" id="zmZonaSelect" required></select>
            </label>
            <label>Estado resultante *
              <select name="estado">
                <option value="atacada">Atacada / Mantenimiento hecho (OK)</option>
                <option value="pendiente">Con pendiente / Falta revisar algo</option>
              </select>
            </label>
          </div>
          <label>Técnico / Responsable<input name="quien" placeholder="Ej. Mateo Castro · Grupo 4-1" /></label>
          <label>¿Qué se hizo en esta zona? *<textarea name="hecho" rows="3" required placeholder="Ej. Se bajó la estación de sellado, se cambiaron rodamientos lineales, se lubricó y se tomaron tiempos…"></textarea></label>
          <label>¿Qué falta por revisar o atacar en esta zona? (opcional)<textarea name="pendiente" rows="2" placeholder="Ej. En el eje seguidor falta revisar holgura y pedir resorte de repuesto…"></textarea></label>
          <label>Repuestos usados o requeridos (separados por coma)<input name="repuestos" placeholder="Ej. Rodamiento lineal 25mm, Anillo Seeger, Resorte leva" /></label>
          <div class="zm-form-acts">
            <button type="button" class="ux-btn" id="zmModalCancel">Cancelar</button>
            <button type="submit" class="ux-btn ux-btn--primary">Guardar en historial</button>
          </div>
        </form>
      </div>
    `;
    document.body.appendChild(div);

    const cerrar = () => { div.hidden = true; };
    div.querySelector("#zmModalClose").addEventListener("click", cerrar);
    div.querySelector("#zmModalCancel").addEventListener("click", cerrar);
    div.addEventListener("click", (e) => { if (e.target === div) cerrar(); });
    div.querySelector("#zmForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const f = e.target;
      const mid = f.elements.mid.value;
      const m = typeof machines !== "undefined" ? machines.find((x) => x.id === mid) : null;
      if (!m) return;
      const entry = {
        id: "zm-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 6),
        eqKey: claveEquipo(m),
        eqNombre: m.model || m.name,
        zona: f.elements.zona.value,
        fecha: f.elements.fecha.value || hoyISO(),
        estado: f.elements.estado.value || "atacada",
        quien: f.elements.quien.value.trim(),
        hecho: f.elements.hecho.value.trim(),
        pendiente: f.elements.pendiente.value.trim(),
        repuestos: f.elements.repuestos.value.trim(),
        createdAt: new Date().toISOString()
      };
      store.logs.unshift(entry);
      guardarStore();
      cerrar();
      refrescarVistas(mid);
      window.UX_TOAST?.(`Registrado en ${entry.zona} (${fmtCorta(entry.fecha)})`);
    });
  }

  function abrirModalRegistro(mid, zonaPre = "") {
    const m = typeof machines !== "undefined" ? machines.find((x) => x.id === mid) : null;
    if (!m) return;
    asegurarModal();
    const div = document.getElementById("zmModalBackdrop");
    const f = document.getElementById("zmForm");
    f.reset();
    f.elements.mid.value = m.id;
    f.elements.eqNombre.value = `${m.model || m.name} (${claveEquipo(m)})`;
    f.elements.fecha.value = hoyISO();
    const sel = document.getElementById("zmZonaSelect");
    const zonas = zonasBaseDe(m);
    sel.innerHTML = zonas.map((z) => `<option value="${esc(z.nombre)}">${esc(z.nombre)}</option>`).join("");
    if (zonaPre && zonas.some((z) => z.nombre === zonaPre)) sel.value = zonaPre;
    div.hidden = false;
    f.elements.hecho.focus();
  }

  function agregarZonaCustom(mid) {
    const m = typeof machines !== "undefined" ? machines.find((x) => x.id === mid) : null;
    if (!m) return;
    const nombre = prompt(`Nueva zona, estación o eje para ${m.model || m.name}:\n(Ej. "Eje principal de levas", "Plancha porta-espárrago", "Túnel de enfriamiento")`);
    if (!nombre || !nombre.trim()) return;
    const key = claveEquipo(m);
    if (!store.customZones[key]) store.customZones[key] = [];
    const clean = nombre.trim();
    if (!store.customZones[key].some((z) => plano(z.nombre) === plano(clean))) {
      store.customZones[key].push({ id: plano(clean).replace(/[^a-z0-9]+/g, "-"), nombre: clean });
      guardarStore();
      refrescarVistas(mid);
      window.UX_TOAST?.(`Zona "${clean}" agregada`);
    }
  }

  function refrescarVistas(mid) {
    const panel = document.querySelector('#detailView [data-profile-panel="maintenance"]');
    const curId = mid || (typeof selectedId !== "undefined" ? selectedId : null);
    if (panel && curId && typeof machines !== "undefined") {
      const m = machines.find((x) => x.id === curId);
      const wrap = panel.querySelector("#zonasMaquina");
      if (wrap && m) wrap.innerHTML = renderEnFicha(m);
      if (m) pintarResumenEnActividad(m.id);
    }
    if (document.getElementById("zonasView")?.classList.contains("is-active")) {
      renderVistaGlobal();
    }
  }

  // ---------------------------------------------------------- eventos UI
  document.addEventListener("click", (e) => {
    const filterBtn = e.target.closest("[data-zm-filter]");
    if (filterBtn) {
      filtroFicha.estado = filterBtn.dataset.zmFilter;
      refrescarVistas();
      return;
    }
    const toggleBtn = e.target.closest("[data-zm-toggle]");
    if (toggleBtn && !e.target.closest("[data-zm-act]")) {
      const k = toggleBtn.dataset.zmToggle;
      if (filtroFicha.abierta.has(k)) filtroFicha.abierta.delete(k);
      else filtroFicha.abierta.add(k);
      refrescarVistas();
      return;
    }
    const actBtn = e.target.closest("[data-zm-act]");
    if (actBtn) {
      const act = actBtn.dataset.zmAct;
      const mid = actBtn.dataset.mid;
      const m = typeof machines !== "undefined" ? machines.find((x) => x.id === mid) : null;
      if (act === "nueva") abrirModalRegistro(mid, actBtn.dataset.zona || "");
      else if (act === "addzona") agregarZonaCustom(mid);
      else if (act === "exp-activos" && m) exportarFracttalEquipo(m, "activos");
      else if (act === "exp-repuestos" && m) exportarFracttalEquipo(m, "repuestos");
      return;
    }
    const irTab = e.target.closest("[data-zm-ir-tab]");
    if (irTab) {
      document.querySelector('[data-profile-tab="maintenance"]')?.click();
      setTimeout(() => document.getElementById("zonasMaquina")?.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
      return;
    }
    const gFilter = e.target.closest("[data-zm-gfilter]");
    if (gFilter) {
      vistaGlobal.filtro = gFilter.dataset.zmGfilter;
      renderVistaGlobal();
      return;
    }
    const gAct = e.target.closest("[data-zm-global]");
    if (gAct) {
      if (gAct.dataset.zmGlobal === "correctivo") {
        window.goRegistro?.({ correctivo: true });
        return;
      }
      const t = gAct.dataset.zmGlobal.replace("exp-", "");
      exportarFracttalPlanta(t);
      return;
    }
    const openBtn = e.target.closest("[data-zm-open]");
    if (openBtn) {
      const mid = openBtn.dataset.zmOpen;
      window.openDetail?.(mid);
      setTimeout(() => document.querySelector('[data-profile-tab="maintenance"]')?.click(), 60);
    }
  });

  document.addEventListener("input", (e) => {
    if (e.target && e.target.id === "zmGlobalSearch") {
      vistaGlobal.q = e.target.value;
      renderVistaGlobal();
    }
  });

  // ----------------------------------------------------- vista & hooks
  let zonasRenderedStamp = "";
  function goZonas() {
    if (typeof views !== "undefined" && !views.zonas) {
      views.zonas = document.getElementById("zonasView");
    }
    if (typeof setView === "function") setView("zonas");
    const root = document.getElementById("zonasRoot");
    const st = stampDatos();
    if (zonasRenderedStamp !== st || !root || !root.innerHTML) {
      renderVistaGlobal();
      zonasRenderedStamp = st;
    }
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  // Envolver openDetail para pintar resumen en fichaActividad
  const prevOpen = window.openDetail;
  if (typeof prevOpen === "function") {
    window.openDetail = function (id) {
      const r = prevOpen.apply(this, arguments);
      try { pintarResumenEnActividad(id); } catch (e) { console.error("[Zonas] ficha:", e); }
      return r;
    };
  }

  function resumenPlanta() {
    obtenerIndices();
    if (cacheResumen) return cacheResumen;
    const lista = obtenerEquiposRelevantes();
    let equiposConActividad = 0;
    let zonasAtacadas = 0;
    let zonasPendientes = 0;
    let zonasSinRegistro = 0;
    let listosFracttal = 0;
    const conPend = [];

    lista.forEach((a) => {
      if (a.resumen.cubiertas > 0 || a.repuestos.total > 0 || a.tieneManual) equiposConActividad++;
      zonasAtacadas += a.resumen.atacadas;
      zonasPendientes += a.resumen.conPendiente;
      zonasSinRegistro += a.resumen.sinRegistro;
      if (a.fracttal.pct >= 80) listosFracttal++;
      if (a.resumen.conPendiente > 0) {
        const zPend = a.zonas.find((z) => z.estado === "pendiente");
        conPend.push({
          id: a.machine.id,
          nombre: a.machine.model || a.machine.name,
          cod: a.key,
          pendientesCount: a.resumen.conPendiente,
          atacadasCount: a.resumen.atacadas,
          totalZonas: a.resumen.total,
          primeraPendiente: zPend ? `${zPend.nombre}: ${zPend.pendientes[0]?.texto || "Por revisar"}` : ""
        });
      }
    });

    conPend.sort((a, b) => b.pendientesCount - a.pendientesCount || b.atacadasCount - a.atacadasCount);
    cacheResumen = {
      totalEquipos: lista.length,
      equiposConActividad,
      zonasAtacadas,
      zonasPendientes,
      zonasSinRegistro,
      listosFracttal,
      equiposConPendiente: conPend.length,
      topPendientes: conPend.slice(0, 5)
    };
    return cacheResumen;
  }

  window.ZONAS_MTTO = {
    analizarEquipo,
    resumenPlanta,
    renderEnFicha,
    pintarResumenEnActividad,
    renderVistaGlobal,
    abrirModalRegistro,
    exportarFracttalEquipo,
    exportarFracttalPlanta,
    goZonas
  };
  window.goZonas = goZonas;

  // Iniciar suscripción en nube cuando cargue
  setTimeout(suscribirNube, 400);
})();
