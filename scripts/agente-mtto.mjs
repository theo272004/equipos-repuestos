#!/usr/bin/env node
// ============================================================================
//  CLI DE MEMORIA Y OPERACIONES PARA AGENTES AUTÓNOMOS (agente-mtto.mjs)
// ============================================================================
//  Permite a cualquier agente (o técnico desde terminal) consultar expedientes
//  unificados de equipos, registrar reparaciones/inspecciones con trazabilidad
//  de zonas y repuestos, y gestionar la cola de legalización en Fracttal.
//
//  Uso:
//    npm run mtto -- buscar <texto>
//    npm run mtto -- ficha <codigo_o_nombre> [--json]
//    npm run mtto -- registrar --eq <cod> --fecha AAAA-MM-DD --zona "<estacion>" --hecho "<detalle>" [...]
//    npm run mtto -- cola-fracttal [--json]
//    npm run mtto -- legalizar --id <insp-id> --ot <OT-FRACTTAL> [--nota "<nota>"]
// ============================================================================

import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";
import { listarManuales } from "./lib/manuales.mjs";
import vm from "node:vm";

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), "..");
const INSP_PATH = join(RAIZ, "assets/js/inspecciones-registro.js");

const plano = (t) => String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const slug = (t) => plano(t).replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 48) || "item";
const safeFile = (t) => String(t || "").replace(/[\\/:*?"<>|]+/g, "-").replace(/\s+/g, " ").trim().slice(0, 90);

function loadWindowScript(relPath) {
  const ctx = { window: {} };
  vm.createContext(ctx);
  vm.runInContext(readFileSync(join(RAIZ, relPath), "utf8"), ctx);
  return ctx.window;
}

const wPlan = loadWindowScript("assets/equipos.js");
const wInsp = loadWindowScript("assets/js/inspecciones-registro.js");
const wComp = loadWindowScript("assets/js/componentes-registro.js");
const wMtto = loadWindowScript("assets/js/mtto-data.js");

const I = loadWindowScript("assets/js/identidad-mtto.js").IDENTIDAD_MTTO;
const EQUIPOS = [...(wPlan.EQUIPOS_PLAN?.equipos || []), I.provisional];
const INSPECCIONES = wInsp.INSPECCIONES_REGISTRO || [];
const COMPONENTES = wComp.COMPONENTES_SEGUIDOS || [];
const MTTO = wMtto.MTTO || {};
const MTTO_CAT = MTTO.catalogo?.equipos || [];
const MTTO_HIST = Array.isArray(MTTO.hist?.registros) ? MTTO.hist.registros : [];
const MANUALES_PDF = listarManuales(RAIZ);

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

function detectarFamilia(eq) {
  const txt = plano([eq.n, eq.cc, eq.tipo].join(" "));
  if (/blist|uhlmann|integra\s*320|marchesini.*blist/.test(txt)) return "blistera";
  if (/encapsul|njp|gkf|zanasi|llenadora.*capsul/.test(txt)) return "encapsuladora";
  if (/tablet|fette|rimek|korsch|comprim/.test(txt)) return "tableteadora";
  if (/ensobrad|schmucker|ms\s*235|estuchad|colimatic|marzio|sachet|stick/.test(txt)) return "ensobradora";
  if (/recubr|lecho fluido|huttlin|glatt|r400|r200|bombo|granulad|captador/.test(txt)) return "recubridor";
  return "general";
}

const manualesDe = (eq) => MANUALES_PDF.filter((m) => m.equipos.includes(String(eq.c))).map((m) => m.ruta);

function parseArgs(argv) {
  const pos = [];
  const opts = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith("--")) {
      const k = a.slice(2);
      const next = argv[i + 1];
      if (!next || next.startsWith("--")) {
        opts[k] = true;
      } else {
        if (opts[k] === undefined) opts[k] = next;
        else if (Array.isArray(opts[k])) opts[k].push(next);
        else opts[k] = [opts[k], next];
        i++;
      }
    } else {
      pos.push(a);
    }
  }
  return { pos, opts };
}

function buscarEquipos(query) {
  const tokens = plano(query).split(/\s+/).filter(Boolean);
  if (!tokens.length) return [];
  const exacto = I.aliasExacto(query);
  if (exacto) return EQUIPOS.filter((e) => plano(e.c) === exacto);
  const matches = EQUIPOS.filter((e) => {
    const hay = plano(`${e.c} ${e.n} ${e.u || ""} ${e.cc || ""} ${e.mid || ""} ${I.de(e.c)?.aliases.join(" ") || ""}`);
    return tokens.every((t) => hay.includes(t));
  });
  return matches.sort((a, b) => {
    const qa = plano(query);
    const ea = plano(a.c) === qa || plano(a.n) === qa ? 0 : 1;
    const eb = plano(b.c) === qa || plano(b.n) === qa ? 0 : 1;
    return ea - eb || (b.r?.length || 0) - (a.r?.length || 0);
  });
}

function construirFicha(eq) {
  const familia = detectarFamilia(eq);
  const zonasDef = (PLANTILLAS[familia] || PLANTILLAS.general).filter((z) => !z.solo || z.solo.includes(String(eq.c)));
  const alias = new Set([eq.c, eq.n, eq.mid].filter(Boolean).map(plano));

  const insps = INSPECCIONES.filter((i) => {
    const ieq = plano(i.eq);
    return ieq === plano(eq.c) || ieq === plano(eq.n) || (ieq.length >= 6 && plano(eq.n).includes(ieq));
  });
  const catNames = new Set(MTTO_CAT.filter((c) => (c.fi && eq.mid && c.fi === eq.mid) || plano(c.eq) === plano(eq.n)).map((c) => c.eq));
  const regs = MTTO_HIST.filter((r) => I.coincide(eq.c, r) ?? (catNames.has(r.eq) || alias.has(plano(r.eq)))).sort((a, b) => String(b.f).localeCompare(String(a.f)));
  const comps = COMPONENTES.filter((g) => plano(g.eq) === plano(eq.c) || plano(g.eq) === plano(eq.n));

  const matchZonas = (txt) => zonasDef.filter((z) => z.kw.test(plano(txt))).map((z) => z.nombre);
  const zonas = zonasDef.map((z) => ({ nombre: z.nombre, estado: "sin_registro", ultimaFecha: "", eventos: [], pendientes: [] }));

  insps.forEach((i) => {
    const txt = [i.revisado, i.hallazgos, ...(i.piezas || []).map((p) => p.d)].join(" ");
    const hits = matchZonas(txt);
    const targets = hits.length ? hits : [zonasDef[0].nombre];
    targets.forEach((zn) => {
      const z = zonas.find((x) => x.nombre === zn);
      if (z) z.eventos.push({ fecha: i.fecha, fuente: "Inspección", texto: i.hallazgos || i.revisado, quien: i.quien || "" });
    });
    if ((i.estado || "abierta") !== "cerrada") {
      (i.piezas || []).forEach((p) => {
        const z = zonas.find((x) => x.nombre === (matchZonas(p.d || txt)[0] || targets[0]));
        if (z) z.pendientes.push({ fecha: i.fecha, texto: p.d, urgencia: p.urgencia || "media" });
      });
    }
  });

  regs.filter(() => eq.c !== "17332008").forEach((r) => {
    const txt = [r.de, r.ac].filter(Boolean).join(" · ");
    matchZonas(txt).forEach((zn) => {
      const z = zonas.find((x) => x.nombre === zn);
      if (z) {
        z.eventos.push({ fecha: r.f || "", fuente: r.tp || "Registro", texto: txt, quien: r.tc || "" });
        if (r.ef === "Pendiente" || r.frep) z.pendientes.push({ fecha: r.f || "", texto: r.de || txt, urgencia: "media" });
      }
    });
  });

  zonas.forEach((z) => {
    z.eventos.sort((a, b) => String(b.fecha).localeCompare(String(a.fecha)));
    z.ultimaFecha = z.eventos[0]?.fecha || "";
    if (z.pendientes.length) z.estado = "pendiente";
    else if (z.eventos.length) z.estado = "atacada";
  });

  const repuestos = Array.isArray(eq.r) ? eq.r : [];
  const agotados = repuestos.filter((r) => r.cod && Number(r.e) === 0);

  return {
    equipo: { codigo: eq.c, nombre: eq.n, sede: eq.u || "", centroCosto: eq.cc || "", tipo: eq.tipo || "", familia, fichaId: eq.mid || eq.id || "" },
    obsidianNota: `obsidian-mtto/01-Equipos/${safeFile(`${eq.c} - ${eq.n}`)}.md`,
    zonas,
    intervencionesDetalladas: insps.map((i) => ({
      id: i.id,
      fecha: i.fecha,
      tipo: i.tipo || "parada",
      quien: i.quien || "",
      revisado: i.revisado || "",
      hallazgos: i.hallazgos || "",
      piezasPendientes: i.piezas || [],
      estado: i.estado || "cerrada",
      fracttal: i.fracttal || { estado: "pendiente", ot: "" }
    })),
    totalNovedadesDiarias: regs.length,
    identidad: I.de(eq.c)?.nota || "",
    ultimasNovedadesDiarias: regs.slice(0, 8).map((r) => ({ fecha: r.f, tipo: r.tp, categoria: r.cat, quePaso: r.de, accion: r.ac || "", estado: r.ef || "" })),
    componentesSeguidos: comps,
    repuestos: { total: repuestos.length, agotadosCount: agotados.length, agotados: agotados.slice(0, 15).map((r) => ({ cod: r.cod, desc: r.d, est: r.s, cant: r.q })) },
    manuales: manualesDe(eq)
  };
}

function escribirInspecciones(lista) {
  const orig = readFileSync(INSP_PATH, "utf8");
  const idx = orig.indexOf("window.INSPECCIONES_REGISTRO");
  const header = idx >= 0
    ? orig.slice(0, idx)
    : "// Registro de inspecciones de planta pasadas a limpio.\n";
  const body = `${header}window.INSPECCIONES_REGISTRO = ${JSON.stringify(lista, null, 2)};\n`;
  writeFileSync(INSP_PATH, body, "utf8");
  try {
    execFileSync("node", ["--check", INSP_PATH], { stdio: "pipe" });
  } catch (err) {
    writeFileSync(INSP_PATH, orig, "utf8");
    throw new Error(`Validación de sintaxis falló; archivo restaurado: ${err.message}`);
  }
}

function correrSync() {
  execFileSync("node", [join(RAIZ, "scripts/generar-obsidian.mjs")], { stdio: "inherit" });
  execFileSync("node", [join(RAIZ, "scripts/bump-assets.mjs")], { stdio: "inherit" });
}

// ----------------------------------------------------------------- comandos
const { pos, opts } = parseArgs(process.argv.slice(2));
const cmd = pos[0] || "ayuda";

if (cmd === "ayuda" || cmd === "help" || opts.help) {
  console.log(`Uso: npm run mtto -- <comando> [opciones]

Comandos:
  buscar <texto>                       Busca equipos por código, nombre, sede o área
  ficha <codigo_o_nombre> [--json]     Muestra el expediente unificado del equipo
  parte <equipo> "<lo que molesta>"     Qué ha pasado en esa parte, qué se hace, repuesto y existencia
  registrar                            Registra una nueva intervención / reparación
    --eq <cod_o_nombre>                Código interno o nombre del equipo (obligatorio)
    --zona "<estacion>"                Zona, estación o eje intervenido (obligatorio)
    --hecho "<detalle>"                Qué se hizo para repararlo (obligatorio)
    --fecha AAAA-MM-DD                 Fecha de la intervención (default: hoy)
    --tipo <parada|correctiva|rutina|arranque>  (default: parada)
    --quien "<tecnico>"                Técnico o grupo responsable
    --pendiente "<texto>"              Pendiente abierto (se puede repetir --pendiente)
    --repuesto "cod:desc:cant"         Repuesto requerido/cambiado (repetible)
    --ot-fracttal "<OT>"               Si ya quedó legalizada en Fracttal
    --no-sync                          No regenerar Obsidian/CSVs al final
  cola-fracttal [--json]               Lista intervenciones pendientes por legalizar en Fracttal
  legalizar --id <insp-id> --ot <OT>   Marca una intervención como legalizada en Fracttal
`);
  process.exit(0);
}

if (cmd === "buscar") {
  const q = pos.slice(1).join(" ").trim();
  if (!q) { console.error("Indica un texto a buscar. Ej: npm run mtto -- buscar blister"); process.exit(1); }
  const res = buscarEquipos(q);
  if (opts.json) {
    console.log(JSON.stringify(res.slice(0, 25).map((e) => ({
      codigo: e.c, nombre: e.n, sede: e.u || "", cc: e.cc || "", repuestos: (e.r || []).length,
      obsidian: `obsidian-mtto/01-Equipos/${safeFile(`${e.c} - ${e.n}`)}.md`
    })), null, 2));
    process.exit(0);
  }
  console.log(`Encontrados ${res.length} equipo(s) para "${q}":`);
  res.slice(0, 20).forEach((e) => {
    console.log(`- [${e.c}] ${e.n} · ${e.u || "—"} · ${e.cc || "—"} · ${(e.r || []).length} rep. · obsidian-mtto/01-Equipos/${safeFile(`${e.c} - ${e.n}`)}.md`);
  });
  process.exit(0);
}

if (cmd === "ficha") {
  const q = pos.slice(1).join(" ").trim();
  if (!q) { console.error("Indica código o nombre. Ej: npm run mtto -- ficha 17334017"); process.exit(1); }
  const res = buscarEquipos(q);
  const exact = res.find((e) => plano(e.c) === plano(q) || plano(e.n) === plano(q) || plano(e.mid) === plano(q));
  const eq = exact || (res.length === 1 ? res[0] : null);
  if (!eq) {
    if (!res.length) console.error(`No encontré equipo para "${q}".`);
    else {
      console.error(`"${q}" coincide con ${res.length} equipos. Especifica el código exacto:`);
      res.slice(0, 8).forEach((e) => console.error(`  - ${e.c} · ${e.n}`));
    }
    process.exit(1);
  }
  const f = construirFicha(eq);
  if (opts.json) {
    console.log(JSON.stringify(f, null, 2));
    process.exit(0);
  }
  console.log(`\n=== ${f.equipo.nombre} [${f.equipo.codigo}] ===`);
  console.log(`Sede: ${f.equipo.sede || "—"} | CC: ${f.equipo.centroCosto || "—"} | Familia: ${f.equipo.familia}`);
  console.log(`Nota Obsidian: ${f.obsidianNota}`);
  if (f.identidad) console.log(f.identidad);
  console.log(`\n-- Zonas / Estaciones --`);
  f.zonas.forEach((z) => {
    const tag = z.estado === "atacada" ? "[OK]" : z.estado === "pendiente" ? "[POR REVISAR]" : "[FALTA ATACAR]";
    console.log(`  ${tag} ${z.nombre}${z.ultimaFecha ? ` (última: ${z.ultimaFecha})` : ""}`);
    z.pendientes.forEach((p) => console.log(`      -> Pendiente (${p.fecha}): ${p.texto}`));
  });
  console.log(`\n-- Intervenciones detalladas (${f.intervencionesDetalladas.length}) --`);
  f.intervencionesDetalladas.forEach((i) => {
    console.log(`  * ${i.fecha} [${i.id}] (${i.tipo}) · Fracttal: ${i.fracttal?.estado || "pendiente"}${i.fracttal?.ot ? " OT " + i.fracttal.ot : ""}`);
    console.log(`    Qué hicimos: ${i.hallazgos}`);
    if (i.piezasPendientes.length) console.log(`    Pendientes: ${i.piezasPendientes.map((p) => p.d).join(" | ")}`);
  });
  if (f.ultimasNovedadesDiarias.length) {
    console.log(`\n-- Últimas novedades del registro diario (${f.totalNovedadesDiarias} en total) --`);
    f.ultimasNovedadesDiarias.slice(0, 5).forEach((r) => {
      console.log(`  * ${r.fecha} [${r.tipo}/${r.categoria}] ${r.quePaso}${r.accion ? " => Acción: " + r.accion : ""}`);
    });
  }
  console.log(`\n-- Repuestos y Manuales --`);
  console.log(`  Repuestos en plan: ${f.repuestos.total} | En stock 0: ${f.repuestos.agotadosCount}`);
  f.repuestos.agotados.slice(0, 6).forEach((r) => console.log(`    · [${r.cod}] ${r.desc} (${r.est || "sin estación"})`));
  console.log(`  Manuales PDF: ${f.manuales.length ? f.manuales.join(", ") : "Pendiente"}`);
  process.exit(0);
}

if (cmd === "parte") {
  const { cargarPartes } = await import("./lib/partes.mjs"), { P, expediente } = cargarPartes();
  const res = pos[1] ? buscarEquipos(pos[1]) : [], e = P.de(pos[1]) || (res.length === 1 ? P.de(res[0].c) : null), txt = pos.slice(2).join(" ");
  if (!e) { console.error(`Uso: npm run mtto -- parte <equipo> "<lo que molesta>"\nEquipos con partes: ${Object.entries(P.EQUIPOS).map(([id, x]) => `${id} (${x.n})`).join(", ")}`); process.exit(1); }
  const x = expediente(e.id), h = txt ? P.buscar(e.id, txt) : [];
  if (!h.length) { console.log(`${x.n}. ${txt ? `No reconocí «${txt}». ` : ""}Partes: ${x.partes.map((p) => p.n).join(" · ")}`); process.exit(0); }
  const p = x.partes.find((q) => q.id === h[0].parte.id);
  if (opts.json) { console.log(JSON.stringify({ equipo: x.n, codigo: x.c, desde: x.desde, hasta: x.hasta, corteAlmacen: x.corte, ...p }, null, 2)); process.exit(0); }
  console.log(`\n=== ${x.n} · ${p.n} ===\n${p.consejo}`);
  console.log(`\nReportes: ${p.veces} (${x.desde} a ${x.hasta})${p.hace.length ? `. Lo que se hizo: ${p.hace.map(([t, n]) => `${t.toLowerCase()} ${n}`).join(", ")}` : ""}`);
  if (p.cosas.length) console.log(`Lo que más se ha cambiado: ${p.cosas.map(([t, n]) => `${t} (${n})`).join(", ")}`);
  if (p.pend.length) console.log(`\nPendiente:\n${p.pend.map((q) => `  - ${q.f} ${q.t}`).join("\n")}`);
  console.log(`\nRepuestos (almacén con corte ${x.corte}; confirma la existencia antes de ir):\n${p.rep.length ? p.rep.map((r) => `  - [${r.cod}] ${r.d}: ${r.e > 0 ? `hay ${r.e}${r.ub ? ` en ${r.ub}` : ""}` : "no hay"}${r.propia ? "" : " (sin estación en el plan: confirma que sea de aquí)"}`).join("\n") : "  El plan no tiene repuestos de esta parte."}`);
  console.log(`\nLo último:\n${p.ult.map((u) => `  - ${u.f} ${u.t}`).join("\n") || "  Sin reportes."}`);
  if (h[1] && h[1].n > h[0].n * .6) console.log(`\nTambién podría ser: ${h.slice(1, 3).map((q) => q.parte.n).join(" o ")}.`);
  process.exit(0);
}

if (cmd === "cola-fracttal") {
  const pend = INSPECCIONES.filter((i) => (i?.fracttal?.estado || "pendiente") !== "legalizado");
  if (opts.json) {
    console.log(JSON.stringify(pend, null, 2));
    process.exit(0);
  }
  console.log(`\n=== Cola de legalización Fracttal (${pend.length} intervenciones) ===\n`);
  pend.forEach((i, idx) => {
    const eq = EQUIPOS.find((e) => plano(e.c) === plano(i.eq) || plano(e.n) === plano(i.eq));
    console.log(`${idx + 1}. [${i.id}] ${i.fecha} · ${eq ? `${eq.n} (${eq.c})` : i.eq} · ${i.tipo || "parada"}`);
    console.log(`   Técnico: ${i.quien || "Por confirmar"}`);
    console.log(`   Revisado: ${i.revisado}`);
    console.log(`   Trabajo ejecutado: ${i.hallazgos}`);
    if ((i.piezas || []).length) console.log(`   Pendientes: ${i.piezas.map((p) => p.d).join(" | ")}`);
    console.log(`   Legalizar con: npm run mtto -- legalizar --id ${i.id} --ot <OT-FRACTTAL>\n`);
  });
  process.exit(0);
}

if (cmd === "registrar") {
  const eqArg = opts.eq;
  const zona = opts.zona;
  const hecho = opts.hecho;
  if (!eqArg || !zona || !hecho) {
    console.error("Faltan campos obligatorios: --eq, --zona y --hecho");
    process.exit(1);
  }
  const fecha = opts.fecha || new Date().toISOString().slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) {
    console.error("Formato de fecha inválido (usa AAAA-MM-DD)");
    process.exit(1);
  }
  const matches = buscarEquipos(eqArg);
  const exact = matches.find((e) => plano(e.c) === plano(eqArg) || plano(e.n) === plano(eqArg));
  const eqObj = exact || (matches.length === 1 ? matches[0] : null);
  if (!eqObj && !opts["forzar-nombre"]) {
    console.error(`No se encontró un equipo único para "${eqArg}". Usa el código exacto o pasa --forzar-nombre.`);
    process.exit(1);
  }

  const eqCode = eqObj ? eqObj.c : String(eqArg).trim();
  const baseId = `insp-${fecha.replace(/-/g, "")}-${slug(eqCode).slice(0, 16)}-${slug(zona).slice(0, 24)}`;
  let id = baseId;
  let n = 2;
  while (INSPECCIONES.some((x) => x && x.id === id)) {
    id = `${baseId}-${n++}`;
  }

  const pendientesArr = [];
  const pRaw = opts.pendiente ? (Array.isArray(opts.pendiente) ? opts.pendiente : [opts.pendiente]) : [];
  pRaw.forEach((txt) => {
    String(txt).split(";").map((s) => s.trim()).filter(Boolean).forEach((d) => {
      pendientesArr.push({ cod: "", d, q: "1", urgencia: "media", tipo: "mecanica" });
    });
  });

  const repRaw = opts.repuesto ? (Array.isArray(opts.repuesto) ? opts.repuesto : [opts.repuesto]) : [];
  repRaw.forEach((spec) => {
    const [cod = "", d = "", q = "1"] = String(spec).split(":");
    if (d || cod) pendientesArr.push({ cod: cod.trim(), d: d.trim() || cod.trim(), q: q.trim() || "1", urgencia: "media", tipo: "pieza" });
  });

  const ot = opts["ot-fracttal"] ? String(opts["ot-fracttal"]).trim() : "";
  const nuevo = {
    id,
    eq: eqCode,
    fecha,
    tipo: opts.tipo || "parada",
    quien: opts.quien || "",
    revisado: zona,
    hallazgos: hecho,
    piezas: pendientesArr,
    fotos: [],
    estado: pendientesArr.length ? "abierta" : "cerrada",
    fracttal: {
      estado: ot ? "legalizado" : "pendiente",
      ot,
      fechaLegalizado: ot ? fecha : ""
    },
    createdAt: new Date().toISOString()
  };

  const nuevaLista = [nuevo, ...INSPECCIONES];
  escribirInspecciones(nuevaLista);
  console.log(`✅ Intervención registrada: ${id} (${eqObj ? eqObj.n : eqCode})`);
  if (!opts["no-sync"]) correrSync();
  process.exit(0);
}

if (cmd === "legalizar") {
  const id = opts.id;
  const ot = opts.ot;
  if (!id || !ot) {
    console.error("Uso: npm run mtto -- legalizar --id <insp-id> --ot <OT-FRACTTAL> [--nota \"...\"]");
    process.exit(1);
  }
  const idx = INSPECCIONES.findIndex((i) => i && i.id === id);
  if (idx < 0) {
    console.error(`No existe una intervención con id "${id}" en inspecciones-registro.js`);
    process.exit(1);
  }
  const copia = INSPECCIONES.map((x) => ({ ...x }));
  copia[idx].fracttal = {
    estado: "legalizado",
    ot: String(ot).trim(),
    fechaLegalizado: opts.fecha || new Date().toISOString().slice(0, 10),
    ...(opts.nota ? { nota: String(opts.nota).trim() } : {})
  };
  escribirInspecciones(copia);
  console.log(`✅ Legalizada en Fracttal: ${id} -> OT ${ot}`);
  if (!opts["no-sync"]) correrSync();
  process.exit(0);
}

console.error(`Comando desconocido: ${cmd}. Usa "npm run mtto -- ayuda".`);
process.exit(1);
