// ============================================================================
//  TURNOS DEL PERSONAL DE MANTENIMIENTO
// ============================================================================
//  Grupos, integrantes y ciclo de rotación (6 días: 2 de día, 2 de noche, 2 de
//  descanso) sobre el cuadro de julio de 2026. Lo usan la vista Turnos, el
//  Inicio ("quién está ahora") y el bot de Telegram (/turno).
//
//  Para cambiar la rotación o el personal se edita SOLO este archivo.
//  Un integrante puede ser "Nombre" o { n, desde, hasta } (AAAA-MM-DD).
// ============================================================================
(function (raiz) {
  const roster = {
    sede4: {
      label: "Sede 4",
      groups: [
        { name: "Grupo Sede 4-1", phase: "dia", members: ["Alexander Alberto Algarín Pacheco", "Jhon Alexander Pájaro Ariza", "Leonardo Santos Ramírez", { n: "José Luis Vargas Buitrago", hasta: "2026-10-18" }, "Donicel", { n: "José Luis Vargas Buitrago", desde: "2026-11-01" }, { n: "Quelbys Alberto Sandoval Villarreal", desde: "2026-11-04" }] },
        { name: "Grupo Sede 4-2", phase: "noche", members: ["Bladimir Antonio Escorcia Santos", "Miguel Enrique De la Hoz Salcedo", "Andrés David Vega Ortiz", "Brayan Alexander Caro Mebarak", { n: "Sergio Alexander Vergara Aguirre", desde: "2026-11-01", hasta: "2026-11-03" }, { n: "Oscar de Jesús Martínez Martínez", desde: "2026-11-04" }, { n: "Jean Carlos Orellano Ebratt", desde: "2026-11-04" }] },
        { name: "Grupo Sede 4-3", phase: "descanso", members: ["Luis Miguel Ruiz Bayuelo", "Diego Andrés Chacón Cano", "Yesid Alfredo Anaya Ramírez", { n: "Heiner Alcides Velásquez Mosquera", hasta: "2026-11-18" }, { n: "Sergio Alexander Vergara Aguirre", desde: "2026-11-04" }, { n: "Jesús Ángel Ortiz Zarate", desde: "2026-11-04" }] }
      ]
    },
    sede2: {
      label: "Sede 2 (Vía 40)",
      groups: [
        // Cuadro de noviembre de 2026: José Luis Vargas vuelve a Sede 4-1 el 1 de
        // noviembre y Sergio pasa a Sede 4-3 (del 1 al 3 sigue el turno de Sede 4-2,
        // desde el 4 rota con Sede 4-3). Vía 40 queda con un técnico por grupo.
        // José Luis Vargas pasa de Sede 4-1 a Vía 40-3 el lunes 19 de octubre de 2026 (mismo turno de día).
        // Sergio rota con Alfonso desde el lunes 21 de septiembre de 2026 (antes, turno fijo en Sede 4).
        { name: "Grupo Vía 40-1", phase: "descanso", members: ["Alfonso Enrique Orozco Murillo", { n: "Sergio Alexander Vergara Aguirre", desde: "2026-09-21", hasta: "2026-10-31" }] },
        { name: "Grupo Vía 40-2", phase: "noche", members: ["Samith Arick Sanjuán Otálora"] },
        { name: "Grupo Vía 40-3", phase: "dia", members: ["Oscar Antonio Hernández Sarabia", { n: "José Luis Vargas Buitrago", desde: "2026-10-19", hasta: "2026-10-31" }] }
      ]
    }
  };
  // Hay quien figura dentro de un grupo pero no rota con él: hace turno fijo.
  // En el cuadro se le marca con "2" todos los días en vez de D/N/L.
  const TN_FIJOS = {
    sede4: [
      { nombre: "Sergio Alexander Vergara Aguirre", grupo: "Grupo Sede 4-2", horario: "8:00 a 20:00", hasta: "2026-09-20", nota: "Desde el 21/09/2026 rota en Sede 2 (Grupo Vía 40-1)." },
      // Ingresaron el 1 de octubre de 2026 (reemplazos aprobados por RQ), todos de día.
      // Desde el 4 de noviembre rotan: Jesús Ángel en Sede 4-1, Jean Carlos en Sede 4-2
      // y Quelbys en Sede 4-3 (Quelbys descansa el 3 de noviembre).
      { nombre: "Jean Carlos Orellano Ebratt", grupo: "Turno fijo de día", horario: "8:00 a 20:00", desde: "2026-10-01", hasta: "2026-11-03", nota: "Técnico mecánico de mantenimiento general." },
      { nombre: "Quelbys Alberto Sandoval Villarreal", grupo: "Turno fijo de día", horario: "8:00 a 20:00", desde: "2026-10-01", hasta: "2026-11-02", nota: "Técnico mecánico de mantenimiento general." },
      { nombre: "Jesús Ángel Ortiz Zarate", grupo: "Turno fijo de día", horario: "8:00 a 20:00", desde: "2026-10-01", hasta: "2026-11-03", nota: "Técnico electricista." },
      // Nuevo en el cuadro de noviembre: fijo de día el 2 y 3, desde el 4 rota en Sede 4-2.
      { nombre: "Oscar de Jesús Martínez Martínez", grupo: "Turno fijo de día", horario: "8:00 a 20:00", desde: "2026-11-02", hasta: "2026-11-03" }
    ],
    sede2: []
  };

  // Cómo firma cada técnico en el chat "Mtto Medicamentos" (el nombre, o los 4
  // últimos dígitos del teléfono) y en qué grupo está. Con esto el importador
  // sabe de qué turno y de qué sede es un reporte aunque llegue tarde, con el
  // encabezado de otro turno o sin decir la sede: el reporte de la noche que
  // llega a las 9 de la mañana es de la noche anterior, no del día en que llegó.
  // Quien no está aquí (supervisores, electricistas de apoyo) se ubica por la hora.
  const TN_CHAT = {
    "alexander algarin": "Grupo Sede 4-1", "jhon": "Grupo Sede 4-1", "jair mesa": "Grupo Sede 4-1", "mesari37": "Grupo Sede 4-1", "3481": "Grupo Sede 4-1", "4066": "Grupo Sede 4-1", "donicel": "Grupo Sede 4-1", "sandobal": "Grupo Sede 4-1", "sandoval mecanico": "Grupo Sede 4-1",
    "3014": "Grupo Sede 4-2", "miguel": "Grupo Sede 4-2", "bladimir": "Grupo Sede 4-2", "brayan": "Grupo Sede 4-2", "1867": "Grupo Sede 4-2", "oscar 2 electricista": "Grupo Sede 4-2",
    "lucho": "Grupo Sede 4-3", "diego temporal": "Grupo Sede 4-3", "heiner": "Grupo Sede 4-3", "2880": "Grupo Sede 4-3", "yesid anaya": "Grupo Sede 4-3",
    "alfonsoorozco10": "Grupo Vía 40-1", "sergio vergara electricista": "Grupo Vía 40-1", "2941": "Grupo Vía 40-2", "0864": "Grupo Vía 40-3",
  };
  const claveChat = (autor) => {
    const s = String(autor || "").trim();
    const tel = s.match(/(\d{4})\s*$/);
    if (tel && /^\+?[\d\s.]+$|^t[eé]cnico\b/i.test(s)) return tel[1];
    return s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/^@/, "").replace(/\s+/g, " ");
  };
  // Grupo (y su sede y fase) de quien firma en el chat, o null si no se sabe.
  function grupoDeAutor(autor) {
    const nombre = TN_CHAT[claveChat(autor)];
    if (!nombre) return null;
    for (const [k, sede] of Object.entries(roster)) {
      const g = sede.groups.find((x) => x.name === nombre);
      if (g) return { grupo: g.name, sede: k === "sede2" ? "Sede 2" : "Sede 4", phase: g.phase };
    }
    return null;
  }

  const TN_SUPPORT = [
    { area: "Locativo / Infraestructura", members: ["Néstor Ardila Esparza"] },
    { area: "Preventivo", members: ["Alexi Alexander Arroyo De Moya", "Leiner Andrés Montañez Rodríguez"] },
    { area: "Refrigeración", members: ["Juan Carlos Estupiñán De la Cruz"] }
  ];
  const TN_ANCHOR = Date.UTC(2026, 6, 1); // ancla del ciclo: 1 de julio de 2026
  const TN_CICLO = 6;
  const TN_BLOQUE = 2;
  const TN_PHASE_BLOCKS = {
    dia: ["dia", "noche", "descanso"],
    noche: ["noche", "descanso", "dia"],
    descanso: ["descanso", "dia", "noche"]
  };

  const ANCLA = TN_ANCHOR, CICLO = TN_CICLO, BLOQUE = TN_BLOQUE;
  const nombre = (m) => (typeof m === "string" ? m : m.n);
  const vigente = (m, fecha) => typeof m === "string" || ((!m.desde || fecha >= m.desde) && (!m.hasta || fecha <= m.hasta));
  function estadoDe(fase, fecha) {
    const d = Date.parse(fecha + "T00:00:00Z");
    const dias = Math.floor((d - ANCLA) / 86400000);
    const n = ((dias % CICLO) + CICLO) % CICLO;
    return TN_PHASE_BLOCKS[fase][Math.floor(n / BLOQUE)];
  }
  // Quién trabaja en una fecha y turno ("dia" | "noche"), por sede.
  function quienes(fecha, turno) {
    const out = {};
    Object.entries(roster).forEach(([k, sede]) => {
      const gente = [];
      sede.groups.forEach((g) => {
        if (estadoDe(g.phase, fecha) !== turno) return;
        g.members.filter((m) => vigente(m, fecha)).forEach((m) => gente.push({ nombre: nombre(m), grupo: g.name }));
      });
      if (turno === "dia") (TN_FIJOS[k] || []).filter((f) => vigente({ n: f.nombre, desde: f.desde, hasta: f.hasta }, fecha))
        .forEach((f) => gente.push({ nombre: f.nombre, grupo: f.grupo, fijo: f.horario }));
      out[k] = { sede: sede.label, gente };
    });
    return out;
  }

  const clonar = (o) => JSON.parse(JSON.stringify(o));
  const normClave = (t) => String(t || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, " ").trim();
  const BASE_ROSTER = clonar(roster);
  const BASE_FIJOS = clonar(TN_FIJOS);
  const BASE_SUPPORT = clonar(TN_SUPPORT);
  const STORAGE_KEY = "fc-turnos-roster-v1";
  const ROLES_SLUG = {
    "Mecánico": "mec",
    "Electricista": "elec",
    "Refrigeración": "ref",
    "Locativo": "loc"
  };
  let rolesCustom = {};
  let hayCambios = false;
  let ultimaActualizacion = "";
  const listeners = new Set();

  function aplicarEstado(data) {
    if (!data || typeof data !== "object") return false;
    if (data.roster && data.roster.sede4 && data.roster.sede2) {
      ["sede4", "sede2"].forEach((k) => {
        if (data.roster[k] && Array.isArray(data.roster[k].groups)) {
          roster[k].label = data.roster[k].label || BASE_ROSTER[k].label;
          roster[k].groups = clonar(data.roster[k].groups);
        }
      });
    }
    if (data.fijos && typeof data.fijos === "object") {
      ["sede4", "sede2"].forEach((k) => {
        TN_FIJOS[k] = Array.isArray(data.fijos[k]) ? clonar(data.fijos[k]) : clonar(BASE_FIJOS[k]);
      });
    }
    if (Array.isArray(data.soporte)) {
      TN_SUPPORT.splice(0, TN_SUPPORT.length, ...clonar(data.soporte));
    }
    if (data.roles && typeof data.roles === "object") {
      rolesCustom = { ...data.roles };
    }
    ultimaActualizacion = data.updatedAt || "";
    hayCambios = true;
    return true;
  }

  function restaurarMemoria() {
    ["sede4", "sede2"].forEach((k) => {
      roster[k].label = BASE_ROSTER[k].label;
      roster[k].groups = clonar(BASE_ROSTER[k].groups);
      TN_FIJOS[k] = clonar(BASE_FIJOS[k]);
    });
    TN_SUPPORT.splice(0, TN_SUPPORT.length, ...clonar(BASE_SUPPORT));
    rolesCustom = {};
    hayCambios = false;
    ultimaActualizacion = "";
  }

  function notificar() {
    listeners.forEach((fn) => { try { fn(); } catch (e) {} });
    if (typeof window !== "undefined" && window.NUCLEO && typeof window.NUCLEO.emitir === "function") {
      try { window.NUCLEO.emitir("turnos"); } catch (e) {}
    }
  }

  function snapshot() {
    return {
      roster: clonar(roster),
      fijos: clonar(TN_FIJOS),
      soporte: clonar(TN_SUPPORT),
      roles: { ...rolesCustom },
      updatedAt: ultimaActualizacion || new Date().toISOString()
    };
  }

  function nubeDoc() {
    if (typeof window === "undefined") return null;
    const c = window.CLOUD;
    if (c && c.enabled && c.db && typeof c.db.collection === "function") {
      return c.db.collection("config").doc("turnos_roster");
    }
    return null;
  }

  function persistir(subirNube = true) {
    hayCambios = true;
    ultimaActualizacion = new Date().toISOString();
    const data = snapshot();
    if (typeof localStorage !== "undefined") {
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch (e) {}
    }
    if (subirNube) {
      const ref = nubeDoc();
      if (ref) {
        try { ref.set(data).catch(() => {}); } catch (e) {}
      }
    }
    notificar();
  }

  // Cargar estado local inmediatamente si existe navegador
  if (typeof localStorage !== "undefined") {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") aplicarEstado(parsed);
      }
    } catch (e) {}
  }

  // Sincronización silenciosa con Firestore al cargar la página
  function conectarNube() {
    const ref = nubeDoc();
    if (!ref) return;
    try {
      ref.onSnapshot((snap) => {
        if (!snap || !snap.exists) return;
        const data = snap.data();
        if (!data || typeof data !== "object") return;
        if (data.restaurado) {
          if (!ultimaActualizacion || (data.updatedAt && data.updatedAt > ultimaActualizacion)) {
            if (typeof localStorage !== "undefined") {
              try { localStorage.removeItem(STORAGE_KEY); } catch (e) {}
            }
            restaurarMemoria();
            ultimaActualizacion = data.updatedAt || "";
            notificar();
          }
          return;
        }
        if (!ultimaActualizacion || (data.updatedAt && data.updatedAt > ultimaActualizacion)) {
          if (aplicarEstado(data)) {
            if (typeof localStorage !== "undefined") {
              try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch (e) {}
            }
            notificar();
          }
        }
      }, () => {});
    } catch (e) {}
  }
  if (typeof document !== "undefined") {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", conectarNube, { once: true });
    else conectarNube();
  }

  // Especialidad de cada técnico en planta (prioriza cambio manual del usuario)
  function especialidad(nom) {
    const custom = rolesCustom[normClave(nom)];
    if (custom && ROLES_SLUG[custom]) return { rol: custom, slug: ROLES_SLUG[custom] };
    const s = normClave(nom);
    if (/nestor/i.test(s)) return { rol: "Locativo", slug: "loc" };
    if (/juan\s*carlos|estupi[nñ]an|refrigeraci/i.test(s)) return { rol: "Refrigeración", slug: "ref" };
    if (/yesid|heiner|bladimir|brayan|oscar\s+antonio|sergio|leonardo\s+santos|ortiz\s+zarate|donicel|\bleo\b/i.test(s)) return { rol: "Electricista", slug: "elec" };
    return { rol: "Mecánico", slug: "mec" };
  }

  function destinos() {
    const out = [];
    ["sede4", "sede2"].forEach((k) => {
      const sedeCorto = k === "sede2" ? "Sede 2" : "Sede 4";
      (roster[k].groups || []).forEach((g, idx) => {
        out.push({ id: `rot:${k}:${idx}`, label: `${g.name} (${sedeCorto})` });
      });
    });
    out.push({ id: "fijo:sede4", label: "Turno fijo · Sede 4 (8:00 a 20:00)" });
    out.push({ id: "fijo:sede2", label: "Turno fijo · Sede 2 (8:00 a 20:00)" });
    TN_SUPPORT.forEach((s, idx) => {
      out.push({ id: `apoyo:${idx}`, label: `Apoyo · ${s.area}` });
    });
    return out;
  }

  function quitarDeOrigen(nom, origen) {
    const k = normClave(nom);
    if (!origen || !k) return false;
    const parts = String(origen).split(":");
    if (parts[0] === "rot") {
      const g = roster[parts[1]] && roster[parts[1]].groups && roster[parts[1]].groups[Number(parts[2])];
      if (!g) return false;
      const antes = g.members.length;
      g.members = g.members.filter((m) => normClave(nombre(m)) !== k);
      return g.members.length !== antes;
    }
    if (parts[0] === "fijo") {
      const arr = TN_FIJOS[parts[1]];
      if (!Array.isArray(arr)) return false;
      const antes = arr.length;
      TN_FIJOS[parts[1]] = arr.filter((f) => normClave(f.nombre) !== k);
      return TN_FIJOS[parts[1]].length !== antes;
    }
    if (parts[0] === "apoyo") {
      const s = TN_SUPPORT[Number(parts[1])];
      if (!s || !Array.isArray(s.members)) return false;
      const antes = s.members.length;
      s.members = s.members.filter((m) => normClave(m) !== k);
      return s.members.length !== antes;
    }
    return false;
  }

  function agregarADestino(nom, destino, horario) {
    const limpio = String(nom || "").replace(/\s+/g, " ").trim();
    const k = normClave(limpio);
    if (!limpio || !destino) return false;
    const parts = String(destino).split(":");
    if (parts[0] === "rot") {
      const g = roster[parts[1]] && roster[parts[1]].groups && roster[parts[1]].groups[Number(parts[2])];
      if (!g) return false;
      if (!g.members.some((m) => normClave(nombre(m)) === k)) g.members.push(limpio);
      return true;
    }
    if (parts[0] === "fijo") {
      if (!Array.isArray(TN_FIJOS[parts[1]])) TN_FIJOS[parts[1]] = [];
      if (!TN_FIJOS[parts[1]].some((f) => normClave(f.nombre) === k)) {
        TN_FIJOS[parts[1]].push({ nombre: limpio, grupo: "Turno fijo de día", horario: horario || "8:00 a 20:00" });
      }
      return true;
    }
    if (parts[0] === "apoyo") {
      const s = TN_SUPPORT[Number(parts[1])];
      if (!s || !Array.isArray(s.members)) return false;
      if (!s.members.some((m) => normClave(m) === k)) s.members.push(limpio);
      return true;
    }
    return false;
  }

  function agregarPersona({ nombre: nom, destino, rol, horario } = {}) {
    const limpio = String(nom || "").replace(/\s+/g, " ").trim();
    if (!limpio || !destino) return false;
    const ok = agregarADestino(limpio, destino, horario);
    if (!ok) return false;
    if (rol && ROLES_SLUG[rol]) rolesCustom[normClave(limpio)] = rol;
    persistir(true);
    return true;
  }

  function quitarPersona({ nombre: nom, origen } = {}) {
    const ok = quitarDeOrigen(nom, origen);
    if (ok) persistir(true);
    return ok;
  }

  function moverPersona({ nombre: nom, origen, destino } = {}) {
    const limpio = String(nom || "").replace(/\s+/g, " ").trim();
    if (!limpio || !origen || !destino || origen === destino) return false;
    const rolActual = especialidad(limpio).rol;
    const quitado = quitarDeOrigen(limpio, origen);
    const agregado = agregarADestino(limpio, destino);
    if (!quitado && !agregado) return false;
    if (rolActual && ROLES_SLUG[rolActual]) rolesCustom[normClave(limpio)] = rolActual;
    persistir(true);
    return true;
  }

  function cambiarRol(nom, rol) {
    const k = normClave(nom);
    if (!k || !ROLES_SLUG[rol]) return false;
    rolesCustom[k] = rol;
    persistir(true);
    return true;
  }

  function tieneCambios() {
    return hayCambios;
  }

  function restaurarBase() {
    restaurarMemoria();
    const ts = new Date().toISOString();
    ultimaActualizacion = ts;
    if (typeof localStorage !== "undefined") {
      try { localStorage.removeItem(STORAGE_KEY); } catch (e) {}
    }
    const ref = nubeDoc();
    if (ref) {
      try { ref.set({ restaurado: true, updatedAt: ts }).catch(() => {}); } catch (e) {}
    }
    notificar();
  }

  function alCambiar(fn) {
    if (typeof fn !== "function") return () => {};
    listeners.add(fn);
    return () => listeners.delete(fn);
  }

  // De qué turno es un mensaje enviado el día `fecha` a la `hora` ("HH:MM").
  // El de día (8 a 20) se reporta esa tarde o noche; el de la noche (20 a 8),
  // a la mañana siguiente. `pista` es lo que dice el encabezado ("Día" o
  // "Noche"), que a veces viene copiado de otro reporte: si quien firma tiene
  // grupo, manda el turno que de verdad trabajó ese grupo.
  function turnoDelMensaje(fecha, hora, autor, pista) {
    const h = Number(String(hora || "").slice(0, 2)) || 0;
    const antes = new Date(Date.parse(fecha + "T00:00:00Z") - 864e5).toISOString().slice(0, 10);
    const porHora = h < 5 ? [["Día", antes], ["Noche", antes]] : h < 14 ? [["Noche", antes], ["Día", fecha]] : [["Día", fecha], ["Noche", antes]];
    const orden = pista ? [...porHora.filter((c) => c[0] === pista), ...porHora.filter((c) => c[0] !== pista)] : porHora;
    const g = grupoDeAutor(autor);
    const ok = g && orden.find(([t, f]) => estadoDe(g.phase, f) === (t === "Día" ? "dia" : "noche"));
    const [t, f] = ok || orden[0];
    return { turno: t, fecha: f, grupo: ok ? g.grupo : "", sede: g ? g.sede : "" };
  }

  raiz.TURNOS = {
    roster, fijos: TN_FIJOS, soporte: TN_SUPPORT, ancla: ANCLA, ciclo: CICLO, bloque: BLOQUE, fases: TN_PHASE_BLOCKS,
    estadoDe, quienes, nombre, vigente, especialidad, chat: TN_CHAT, grupoDeAutor, turnoDelMensaje,
    destinos, agregarPersona, quitarPersona, moverPersona, cambiarRol, tieneCambios, restaurarBase, alCambiar
  };
})(typeof window !== "undefined" ? window : globalThis);
