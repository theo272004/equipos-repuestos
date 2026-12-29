#!/usr/bin/env node
// ============================================================================
//  GENERADOR DE RED DE CONOCIMIENTO EN OBSIDIAN + EXPORTACIÓN FRACTTAL (CSV)
// ============================================================================
//  Unifica los datos del repositorio (plan DMM-179, fichas, inspecciones,
//  registro diario y manuales PDF) en:
//    1. obsidian-mtto/   → Bóveda Obsidian lista para abrir con Graph View
//                          codificado por color (Equipos ↔ Zonas ↔ Repuestos
//                          ↔ Mantenimientos ↔ Manuales).
//    2. export-fracttal/ → Tablas CSV UTF-8 (con BOM) listas para cargar en
//                          Fracttal (Activos/Sub-equipos, Repuestos BOM,
//                          Pendientes y Alistamiento).
//
//  Uso: node scripts/generar-obsidian.mjs
// ============================================================================

import { readFileSync, writeFileSync, mkdirSync, readdirSync, existsSync, rmSync, cpSync } from "node:fs";
import { join, dirname, basename } from "node:path";
import { fileURLToPath } from "node:url";
import { listarManuales } from "./lib/manuales.mjs";
import vm from "node:vm";

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), "..");
const VAULT = join(RAIZ, "obsidian-mtto");
const FRACTTAL_DIR = join(RAIZ, "export-fracttal");

const plano = (t) => String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const slug = (t) => plano(t).replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 64) || "sin-nombre";
const safeFile = (t) => String(t || "").replace(/[\\/:*?"<>|]+/g, "-").replace(/\s+/g, " ").trim().slice(0, 90);
const csvCell = (v) => {
  const s = String(v ?? "").replace(/\r?\n/g, " ").trim();
  return /[",;\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
const writeCSV = (file, headers, rows) => {
  const bom = "\uFEFF";
  const content = bom + [headers.map(csvCell).join(","), ...rows.map((r) => r.map(csvCell).join(","))].join("\n");
  writeFileSync(file, content, "utf8");
};

// 1. Cargar datos del repositorio en un sandbox limpio
function loadWindowScript(relPath) {
  const ctx = { window: {} };
  vm.createContext(ctx);
  vm.runInContext(readFileSync(join(RAIZ, relPath), "utf8"), ctx);
  return ctx.window;
}

const wPlan = loadWindowScript("assets/equipos.js");
const wInsp = loadWindowScript("assets/js/inspecciones-registro.js");
const wMtto = loadWindowScript("assets/js/mtto-data.js");
const wCompras = loadWindowScript("assets/js/compras-data.js");

const I = loadWindowScript("assets/js/identidad-mtto.js").IDENTIDAD_MTTO;
const EQUIPOS = wPlan.EQUIPOS_PLAN?.equipos || [];
const INSPECCIONES = wInsp.INSPECCIONES_REGISTRO || [];
const MTTO = wMtto.MTTO || {};
const MTTO_CAT = MTTO.catalogo?.equipos || [];
const MTTO_HIST = Array.isArray(MTTO.hist?.registros) ? MTTO.hist.registros : [];
const COMPRAS_DATA = wCompras.COMPRAS_DATA || { lineas: [] };

const MANUALES_PDF = listarManuales(RAIZ);

// Misma taxonomía de zonas que assets/js/zonas-mtto.js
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

// "solo": zona propia de algunos equipos de la familia, no de todos.
const zonasDe = (familia, cod) => (PLANTILLAS[familia] || PLANTILLAS.general).filter((z) => !z.solo || z.solo.includes(String(cod)));

function detectarFamilia(eq) {
  const txt = plano([eq.n, eq.cc, eq.tipo].join(" "));
  if (/blist|uhlmann|integra\s*320|marchesini.*blist/.test(txt)) return "blistera";
  if (/encapsul|njp|gkf|zanasi|llenadora.*capsul/.test(txt)) return "encapsuladora";
  if (/tablet|fette|rimek|korsch|comprim/.test(txt)) return "tableteadora";
  if (/ensobrad|schmucker|ms\s*235|estuchad|colimatic|marzio|sachet|stick/.test(txt)) return "ensobradora";
  if (/recubr|lecho fluido|huttlin|glatt|r400|r200|bombo|granulad|captador/.test(txt)) return "recubridor";
  return "general";
}

const manualesDe = (eq) => MANUALES_PDF.filter((m) => m.equipos.includes(String(eq.c)));

// 2. Preparar directorios limpios
for (const dir of [
  VAULT,
  join(VAULT, ".obsidian"),
  join(VAULT, "00-Inicio"),
  join(VAULT, "01-Equipos"),
  join(VAULT, "02-Zonas"),
  join(VAULT, "03-Repuestos"),
  join(VAULT, "04-Mantenimientos"),
  join(VAULT, "05-Manuales"),
  FRACTTAL_DIR
]) {
  mkdirSync(dir, { recursive: true });
}

// Limpiar notas generadas previamente para evitar huérfanas
for (const sub of ["01-Equipos", "02-Zonas", "03-Repuestos", "04-Mantenimientos", "05-Manuales"]) {
  const d = join(VAULT, sub);
  for (const f of readdirSync(d)) {
    if (f.endsWith(".md")) rmSync(join(d, f));
  }
}

// Equipos sin repuestos ni registros que ya estaban en la exportación de activos.
// Entraron por un vínculo de manual equivocado; se conservan para no quitarlos de Fracttal.
const CONSERVAR = new Set([
  "120308039", "125334001", "125334002", "125334004", "125334005", "125334006", "125334007", "130101002",
  "130101003", "130101007", "130101008", "130107002", "130107003", "130302001", "130302002", "130302003",
  "130302004", "130302013", "130302014", "130302015", "130302016", "130302017", "130302018", "130302112",
  "130310002", "130310003", "130317001", "130317002", "130317003", "141373004", "16303002", "16370004",
  "17304004", "17306002", "17306003", "17334002", "17334006"
]);

// 3. Indexar relaciones: Equipos ↔ Zonas ↔ Repuestos ↔ Mantenimientos ↔ Manuales
const zonasGlobales = new Map(); // zonaNombre -> { equipos: [], atacadas: [], pendientes: [], sinRegistro: [] }
const repuestosGlobales = new Map(); // cod -> { cod, desc, equipos: Map<eqNote, { eq, q, f, u }> }
const manualesGlobales = new Map(); // ruta -> { pdf, ruta, noteName, equipos: Set }
MANUALES_PDF.forEach(({ ruta, nombre }) => {
  manualesGlobales.set(ruta, { pdf: nombre, ruta, noteName: `MANUAL-${slug(nombre.replace(/\.pdf$/i, ""))}`, equipos: new Set() });
});

// Índice rápido de inspecciones y registros históricos
const eqConActividad = [];
const csvActivos = [];
const csvRepuestos = [];
const csvPendientes = [];
const csvResumen = [];

// También soportar equipos mencionados en inspecciones que no coinciden por código numérico (ej. "Blíster 8", "Blíster 9")
const eqMapByKey = new Map();
EQUIPOS.forEach((e) => eqMapByKey.set(plano(e.c), e));

const extraEquipos = [];
INSPECCIONES.forEach((i) => {
  if (!i.eq) return;
  const hit = EQUIPOS.find((e) => e.c === i.eq || plano(e.n) === plano(i.eq) || plano(e.n).includes(plano(i.eq)));
  if (!hit && !extraEquipos.some((x) => plano(x.c) === plano(i.eq))) {
    extraEquipos.push({ c: i.eq, id: "eq-" + slug(i.eq), mid: "", n: i.eq, u: "SEDE 4", cc: "PRODUCCIÓN", tipo: "PRINCIPAL", r: [] });
  }
});

const TODOS_EQUIPOS = [...EQUIPOS, ...extraEquipos];

for (const eq of TODOS_EQUIPOS) {
  const familia = detectarFamilia(eq);
  const zonasDef = zonasDe(familia, eq.c);
  const alias = new Set([eq.c, eq.n, eq.mid].filter(Boolean).map(plano));

  // Buscar inspecciones de este equipo
  const insps = INSPECCIONES.filter((i) => {
    const ieq = plano(i.eq);
    return ieq === plano(eq.c) || ieq === plano(eq.n) || (ieq.length >= 6 && plano(eq.n).includes(ieq));
  });

  // Buscar registros en MTTO_HIST
  const catNames = new Set(MTTO_CAT.filter((c) => c.fi && eq.mid && c.fi === eq.mid || plano(c.eq) === plano(eq.n)).map((c) => c.eq));
  const regs = MTTO_HIST.filter((r) => I.coincide(eq.c, r) ?? (catNames.has(r.eq) || alias.has(plano(r.eq))));

  const repuestos = Array.isArray(eq.r) ? eq.r : [];
  const manuales = manualesDe(eq);

  // Solo generar nota individual para equipos con repuestos, inspecciones, historial, ficha rica o manual
  const esRelevante = repuestos.length > 0 || insps.length > 0 || regs.length > 0 || !!eq.mid || manuales.length > 0 || CONSERVAR.has(eq.c);
  if (!esRelevante) continue;

  const eqNoteName = safeFile(`${eq.c} - ${eq.n}`);

  // Analizar zonas del equipo
  const zonasEstado = zonasDef.map((z) => ({
    nombre: z.nombre,
    estado: "sin_registro",
    ultimaFecha: "",
    eventos: [],
    pendientes: []
  }));

  const matchZonas = (txt) => {
    const t = plano(txt);
    return zonasDef.filter((z) => z.kw.test(t)).map((z) => z.nombre);
  };

  insps.forEach((i) => {
    const txt = [i.revisado, i.hallazgos, ...(i.piezas || []).map((p) => p.d)].join(" ");
    const hits = matchZonas(txt);
    const targets = hits.length ? hits : [zonasDef[0].nombre];
    const mttoNote = `MTTO-${i.fecha}-${slug(eq.n).slice(0, 28)}`;
    targets.forEach((zn) => {
      const zObj = zonasEstado.find((x) => x.nombre === zn);
      if (zObj) {
        zObj.eventos.push({ fecha: i.fecha, fuente: "Inspección", quien: i.quien || "", texto: i.hallazgos || i.revisado, link: mttoNote });
      }
    });
    if ((i.estado || "abierta") !== "cerrada") {
      (i.piezas || []).forEach((p) => {
        const pz = matchZonas(p.d || txt)[0] || targets[0];
        const zObj = zonasEstado.find((x) => x.nombre === pz);
        if (zObj) zObj.pendientes.push({ fecha: i.fecha, texto: p.d, urgencia: p.urgencia || "media" });
      });
    }
  });

  regs.filter(() => eq.c !== "17332008").forEach((r) => {
    const txt = [r.de, r.ac].filter(Boolean).join(" · ");
    const hits = matchZonas(txt);
    hits.forEach((zn) => {
      const zObj = zonasEstado.find((x) => x.nombre === zn);
      if (zObj) {
        zObj.eventos.push({ fecha: r.f || "", fuente: r.tp || "Registro", quien: r.tc || "", texto: txt });
        if (r.ef === "Pendiente" || r.frep) zObj.pendientes.push({ fecha: r.f || "", texto: r.de || txt, urgencia: "media" });
      }
    });
  });

  zonasEstado.forEach((z) => {
    z.eventos.sort((a, b) => String(b.fecha).localeCompare(String(a.fecha)));
    z.ultimaFecha = z.eventos[0]?.fecha || "";
    if (z.pendientes.length) z.estado = "pendiente";
    else if (z.eventos.length) z.estado = "atacada";
    else z.estado = "sin_registro";

    // Registrar en mapa global de zonas
    if (!zonasGlobales.has(z.nombre)) {
      zonasGlobales.set(z.nombre, { nombre: z.nombre, atacadas: [], pendientes: [], sinRegistro: [] });
    }
    const zg = zonasGlobales.get(z.nombre);
    const entry = { eqNoteName, eq, ultimaFecha: z.ultimaFecha, pendientes: z.pendientes };
    if (z.estado === "atacada") zg.atacadas.push(entry);
    else if (z.estado === "pendiente") zg.pendientes.push(entry);
    else zg.sinRegistro.push(entry);

    // CSV Activos y sub-equipos para Fracttal
    csvActivos.push([
      eq.c, eq.n, eq.u || "", eq.cc || "", eq.tipo || "", familia,
      z.nombre,
      z.estado === "atacada" ? "Atacada OK" : z.estado === "pendiente" ? "Por revisar" : "Falta atacar",
      z.ultimaFecha || "",
      z.pendientes.map((p) => p.texto).join(" | ")
    ]);

    z.pendientes.forEach((p) => {
      csvPendientes.push([eq.c, eq.n, z.nombre, p.fecha || "", p.urgencia || "media", p.texto]);
    });
  });

  // Repuestos del equipo
  repuestos.forEach((r) => {
    const cod = String(r.cod || r.c || "").trim();
    const desc = String(r.d || r.n || "").trim();
    const frec = r.xls?.f || r.f || "";
    const ult = r.xls?.ej || r.u || "";
    csvRepuestos.push([eq.c, eq.n, r.s || "", cod, desc, r.q || 1, frec, ult, r.e ?? "", r.ub || ""]);
    if (cod) {
      if (!repuestosGlobales.has(cod)) repuestosGlobales.set(cod, { cod, desc, ub: r.ub || "", exist: r.e ?? "", equipos: new Map() });
      repuestosGlobales.get(cod).equipos.set(eqNoteName, { eq, s: r.s || "", q: r.q || 1, f: frec, u: ult });
    }
  });

  // Manuales vinculados
  manuales.forEach(({ ruta }) => {
    manualesGlobales.get(ruta)?.equipos.add(eqNoteName);
  });

  // Cálculo de alistamiento Fracttal
  const atacadas = zonasEstado.filter((z) => z.estado === "atacada").length;
  const conPend = zonasEstado.filter((z) => z.estado === "pendiente").length;
  const sinReg = zonasEstado.filter((z) => z.estado === "sin_registro").length;
  const checks = [
    !!eq.c,
    !!eq.mid,
    (atacadas + conPend) > 0,
    repuestos.length > 0,
    manuales.length > 0,
    (insps.length + regs.length) > 0
  ];
  const fracttalPct = Math.round((checks.filter(Boolean).length / checks.length) * 100);

  csvResumen.push([eq.c, eq.n, eq.u || "", eq.cc || "", familia, atacadas, conPend, sinReg, repuestos.length, manuales.length, fracttalPct]);
  eqConActividad.push({ eq, eqNoteName, familia, zonasEstado, atacadas, conPend, sinReg, repuestos, manuales, insps, regs, fracttalPct });
}

// 4. Determinar qué repuestos tienen nota propia (compartidos en >= 2 equipos o de equipos con ficha)
const repuestosConNota = new Set();
for (const [cod, info] of repuestosGlobales.entries()) {
  if (info.equipos.size >= 2) repuestosConNota.add(cod);
}

// 5. Escribir notas de Equipos (01-Equipos/)
for (const item of eqConActividad) {
  const { eq, eqNoteName, familia, zonasEstado, atacadas, conPend, sinReg, repuestos, manuales, insps, regs, fracttalPct } = item;
  const notaIdentidad = I.de(eq.c)?.nota;
  const identidad = [
    notaIdentidad,
    eq.c === "17332008" ? `**Novedades en el Registro diario:** ${regs.length}. Las zonas necesitan respaldo específico.` : ""
  ].filter(Boolean).map((linea) => "\n> " + linea).join("");
  const tags = ["equipo", `familia/${familia}`, conPend > 0 ? "pendiente" : "al-dia", fracttalPct >= 80 ? "fracttal-listo" : "fracttal-pendiente"];
  const md = `---
tipo: equipo
codigo: "${eq.c}"
nombre: "${eq.n.replace(/"/g, "'")}"
sede: "${eq.u || ""}"
centro_costo: "${eq.cc || ""}"
familia: "${familia}"
zonas_atacadas: ${atacadas}
zonas_pendientes: ${conPend}
zonas_sin_registro: ${sinReg}
repuestos_count: ${repuestos.length}
fracttal_pct: ${fracttalPct}
tags: [${tags.join(", ")}]
---

# ${eq.n} (\`${eq.c}\`)

> **Ubicación:** ${eq.u || "—"} · **Área / CC:** ${eq.cc || "—"} · **Familia:** \`${familia}\`
> **Cobertura de zonas:** ✅ ${atacadas} atacadas · ⚠️ ${conPend} por revisar · ⬜ ${sinReg} falta atacar
> **Alistamiento Fracttal:** **${fracttalPct}%** · [[MOC-Planta|← Volver al Mapa de Planta]] · [[Preparacion-Fracttal|Alistamiento Fracttal]]${identidad}

## 🗺️ Mapa de Zonas / Estaciones (Qué hemos atacado y qué falta)

| Zona / Estación | Estado | Última fecha | Detalle / Pendiente por revisar |
|---|---|---|---|
${zonasEstado.map((z) => {
  const ico = z.estado === "atacada" ? "✅ Atacada" : z.estado === "pendiente" ? "⚠️ Por revisar" : "⬜ Falta atacar";
  const det = z.pendientes.length
    ? `**Falta:** ${z.pendientes.map((p) => p.texto).join("; ").replace(/\|/g, "/")}`
    : (z.eventos[0]?.texto || "Sin intervención registrada").slice(0, 110).replace(/\|/g, "/");
  return `| [[${safeFile(z.nombre)}]] | ${ico} | ${z.ultimaFecha || "—"} | ${det} |`;
}).join("\n")}

## 🔧 Repuestos del Equipo (${repuestos.length})

${repuestos.length ? `| Estación / Sistema | Código | Descripción | Cant. | Frecuencia | Último cambio |
|---|---|---|---|---|---|
${repuestos.slice(0, 80).map((r) => {
  const cod = String(r.cod || r.c || "").trim();
  const codLink = cod && repuestosConNota.has(cod) ? `[[REP-${safeFile(cod)}|${cod}]]` : `\`${cod || "—"}\``;
  return `| ${String(r.s || "—").replace(/\|/g, "/")} | ${codLink} | ${String(r.d || r.n || "").replace(/\|/g, "/")} | ${r.q || 1} | ${r.xls?.f || r.f || "—"} | ${r.xls?.ej || r.u || "—"} |`;
}).join("\n")}` : "_Sin repuestos cargados todavía en el plan DMM-179._"}

## 📅 Últimos Mantenimientos e Inspecciones

${insps.length ? insps.map((i) => `- [[MTTO-${i.fecha}-${slug(eq.n).slice(0, 28)}|${i.fecha} — ${i.tipo || "mantenimiento"}]] (${i.quien || "Taller"}): ${(i.hallazgos || i.revisado || "").slice(0, 160)}`).join("\n") : "_Sin inspecciones detalladas registradas aún._"}

## 📚 Manuales y Documentación

${manuales.length ? manuales.map((m) => `- [[${manualesGlobales.get(m.ruta).noteName}|${m.nombre}]]`).join("\n") : "_Manual pendiente de vincular para Fracttal._"}
`;
  writeFileSync(join(VAULT, "01-Equipos", `${eqNoteName}.md`), md, "utf8");
}

// 6. Escribir notas de Zonas transversales (02-Zonas/) — el corazón de la red neuronal
for (const [zNombre, zg] of zonasGlobales.entries()) {
  const md = `---
tipo: zona
zona: "${zNombre}"
equipos_atacados: ${zg.atacadas.length}
equipos_pendientes: ${zg.pendientes.length}
equipos_sin_registro: ${zg.sinRegistro.length}
tags: [zona${zg.pendientes.length ? ", pendiente" : ""}]
---

# Zona: ${zNombre}

> Nodo transversal de la planta · [[MOC-Planta|← Mapa de Planta]]

## ⚠️ Equipos con pendiente en esta zona (${zg.pendientes.length})
${zg.pendientes.length ? zg.pendientes.map((x) => `- [[${x.eqNoteName}]] (${x.ultimaFecha || "sin fecha"}): ${x.pendientes.map((p) => p.texto).join(" · ")}`).join("\n") : "_Ninguno con pendiente abierto._"}

## ✅ Equipos ya atacados en esta zona (${zg.atacadas.length})
${zg.atacadas.length ? zg.atacadas.map((x) => `- [[${x.eqNoteName}]] — último mtto: **${x.ultimaFecha || "—"}**`).join("\n") : "_Ninguno registrado aún._"}

## ⬜ Equipos donde falta atacar esta zona (${zg.sinRegistro.length})
${zg.sinRegistro.slice(0, 40).map((x) => `- [[${x.eqNoteName}]]`).join("\n")}
${zg.sinRegistro.length > 40 ? `\n_...y ${zg.sinRegistro.length - 40} equipos más._` : ""}
`;
  writeFileSync(join(VAULT, "02-Zonas", `${safeFile(zNombre)}.md`), md, "utf8");
}

// 7. Escribir notas de Repuestos compartidos (03-Repuestos/)
for (const cod of repuestosConNota) {
  const info = repuestosGlobales.get(cod);
  const md = `---
tipo: repuesto
codigo: "${cod}"
equipos_compartidos: ${info.equipos.size}
tags: [repuesto, compartido]
---

# Repuesto \`${cod}\`

**Descripción:** ${info.desc || "—"}
**Usado en ${info.equipos.size} equipos** (crítico para stock unificado en Fracttal y Almacén):

${[...info.equipos.entries()].map(([note, d]) => `- [[${note}]] · Cant: ${d.q} · Frec: ${d.f || "—"} · Último: ${d.u || "—"}`).join("\n")}
`;
  writeFileSync(join(VAULT, "03-Repuestos", `REP-${safeFile(cod)}.md`), md, "utf8");
}

// 8. Escribir notas de Mantenimientos fechados (04-Mantenimientos/) y preparar cola Fracttal
const colaFracttalRows = [];
const colaFracttalNotes = [];

for (const i of INSPECCIONES) {
  const match = eqConActividad.find((x) => plano(x.eq.c) === plano(i.eq) || plano(x.eq.n) === plano(i.eq) || (plano(i.eq).length >= 6 && plano(x.eq.n).includes(plano(i.eq))));
  const eqName = match ? match.eqNoteName : safeFile(i.eq);
  const eqCod = match ? match.eq.c : i.eq;
  const eqNom = match ? match.eq.n : i.eq;
  const fam = match ? match.familia : "general";
  const zonasDef = zonasDe(fam, eqCod);
  const txt = [i.revisado, i.hallazgos, ...(i.piezas || []).map((p) => p.d)].join(" ");
  const zHits = zonasDef.filter((z) => z.kw.test(plano(txt))).map((z) => z.nombre);
  const noteName = `MTTO-${i.fecha}-${slug(match ? match.eq.n : i.eq).slice(0, 28)}`;
  const fEstado = i.fracttal?.estado || "pendiente";
  const fOt = i.fracttal?.ot || "";

  colaFracttalRows.push([
    i.id,
    i.fecha,
    eqCod,
    eqNom,
    zHits.length ? zHits.join(" | ") : "General",
    i.tipo || "parada",
    i.quien || "",
    i.hallazgos || i.revisado || "",
    (i.piezas || []).map((p) => p.d).join(" | "),
    i.estado || "cerrada",
    fEstado,
    fOt
  ]);
  colaFracttalNotes.push({ i, eqName, noteName, zHits, fEstado, fOt });

  const md = `---
tipo: mantenimiento
id: "${i.id}"
fecha: ${i.fecha}
equipo: "${i.eq}"
tecnico: "${(i.quien || "").replace(/"/g, "'")}"
estado: "${i.estado || "cerrada"}"
fracttal_estado: "${fEstado}"
fracttal_ot: "${fOt}"
tags: [mantenimiento, ${(i.estado || "cerrada") === "abierta" ? "pendiente" : "cerrado"}, ${fEstado === "legalizado" ? "legalizado-fracttal" : "pendiente-fracttal"}]
---

# Mantenimiento ${i.fecha} · [[${eqName}]]

- **ID Registro:** \`${i.id}\`
- **Fecha:** ${i.fecha}
- **Tipo:** ${i.tipo || "parada"}
- **Técnico / Grupo:** ${i.quien || "—"}
- **Estado del trabajo:** ${i.estado || "cerrada"}
- **Zonas atacadas:** ${zHits.length ? zHits.map((z) => `[[${safeFile(z)}]]`).join(" · ") : "General"}

## Qué se revisó
${i.revisado || "—"}

## Qué hicimos para repararlo
${i.hallazgos || "—"}

## Pendientes / Por revisar
${(i.piezas || []).length ? i.piezas.map((p) => `- [ ] **(${p.urgencia || "media"})** ${p.d}${p.cod ? ` · Cód: \`${p.cod}\`` : ""}`).join("\n") : "_Sin pendientes abiertos._"}

## Legalización en Fracttal
- **Estado:** ${fEstado === "legalizado" ? `✅ Legalizado (OT \`${fOt}\`${i.fracttal?.fechaLegalizado ? ` · ${i.fracttal.fechaLegalizado}` : ""})` : "⏳ Pendiente por legalizar en Fracttal"}
- **Comando para cerrar:** \`npm run mtto -- legalizar --id ${i.id} --ot <OT-FRACTTAL>\`
`;
  writeFileSync(join(VAULT, "04-Mantenimientos", `${noteName}.md`), md, "utf8");
}

// 9. Escribir notas de Manuales PDF (05-Manuales/)
for (const info of manualesGlobales.values()) {
  const md = `---
tipo: manual
archivo: "${info.pdf}"
tags: [manual, fracttal]
---

# Manual: ${info.pdf}

- **Archivo en repositorio:** \`../${info.ruta}\`
- **Equipos vinculados (${info.equipos.size}):**
${info.equipos.size ? [...info.equipos].map((e) => `  - [[${e}]]`).join("\n") : "  - _Pendiente de vincular a su equipo._"}
`;
  writeFileSync(join(VAULT, "05-Manuales", `${info.noteName}.md`), md, "utf8");
}

// 10. Escribir MOC-Planta.md y Preparacion-Fracttal.md (00-Inicio/)
const conPendientes = eqConActividad.filter((x) => x.conPend > 0).sort((a, b) => b.conPend - a.conPend);
const topAtacados = eqConActividad.filter((x) => x.atacadas > 0 || x.conPend > 0).sort((a, b) => (b.atacadas + b.conPend) - (a.atacadas + a.conPend));

writeFileSync(join(VAULT, "00-Inicio", "MOC-Planta.md"), `---
tipo: moc
tags: [inicio, moc, planta]
---

# 🧠 Red de Conocimiento · Mantenimiento Farmacápsulas

> Abre la **Vista de Grafo (Ctrl + G)** en Obsidian para ver la red neuronal completa:
> 🔵 Equipos · 🟢 Zonas/Estaciones · 🟠 Repuestos compartidos · 🟣 Mantenimientos fechados · 🩵 Manuales · 🔴 Pendientes

## Resumen de la Red
- **Equipos documentados en la red:** ${eqConActividad.length} (de ${EQUIPOS.length} en plan DMM-179)
- **Zonas / Estaciones conectadas:** ${zonasGlobales.size}
- **Repuestos compartidos (≥2 equipos):** ${repuestosConNota.size}
- **Mantenimientos fechados:** ${INSPECCIONES.length}
- **Manuales PDF indexados:** ${MANUALES_PDF.length}
- **Ruta a Fracttal:** [[Preparacion-Fracttal]]
- **Cola de legalización Fracttal:** [[Cola-Legalizacion-Fracttal]] (${colaFracttalNotes.filter((x) => x.fEstado !== "legalizado").length} pendientes)
- **Alertas de stock y consumo regular:** [[Consumo-y-Alertas]]
- **Guía para agentes autónomos:** [[Guia-Agentes]]

## ⚠️ Equipos con zonas pendientes por revisar (${conPendientes.length})
${conPendientes.map((x) => `- [[${x.eqNoteName}]] — ⚠️ ${x.conPend} pendiente(s) · ✅ ${x.atacadas} atacadas · ⬜ ${x.sinReg} sin tocar`).join("\n") || "_Ninguno._"}

## ✅ Equipos con historial de zonas atacadas (${topAtacados.length})
${topAtacados.slice(0, 25).map((x) => `- [[${x.eqNoteName}]] (\`${x.familia}\`) — ✅ ${x.atacadas} · ⚠️ ${x.conPend} · 🔧 ${x.repuestos.length} repuestos · Fracttal ${x.fracttalPct}%`).join("\n")}

## 🗺️ Zonas principales de planta
${[...zonasGlobales.values()].sort((a, b) => (b.pendientes.length + b.atacadas.length) - (a.pendientes.length + a.atacadas.length)).slice(0, 18).map((z) => `- [[${safeFile(z.nombre)}]] — ✅ ${z.atacadas.length} · ⚠️ ${z.pendientes.length}`).join("\n")}
`, "utf8");

writeFileSync(join(VAULT, "00-Inicio", "Preparacion-Fracttal.md"), `---
tipo: moc
tags: [inicio, fracttal]
---

# 🚀 Plan de Carga a Fracttal (CMMS)

> Archivos CSV generados automáticamente en \`../export-fracttal/\`:
> 1. \`activos-y-subequipos.csv\` (${csvActivos.length} filas de activos + zonas/sub-equipos)
> 2. \`repuestos-bom.csv\` (${csvRepuestos.length} líneas de repuestos por equipo)
> 3. \`pendientes-y-hallazgos.csv\` (${csvPendientes.length} pendientes abiertos por zona)
> 4. \`resumen-alistamiento-fracttal.csv\` (${csvResumen.length} equipos evaluados)

## Secuencia recomendada de carga en Fracttal
1. **Activos y Sub-equipos:** importar \`activos-y-subequipos.csv\` para crear la jerarquía Planta → Equipo → Estación/Zona.
2. **Almacén y BOM:** importar \`repuestos-bom.csv\` asociando cada repuesto con su código interno al activo correspondiente.
3. **Adjuntar Manuales:** vincular los PDFs de [[MOC-Planta]] (\`05-Manuales/\`) a cada ficha en Fracttal.
4. **Planes Preventivos y Pendientes:** cargar las tareas abiertas desde \`pendientes-y-hallazgos.csv\` y las frecuencias del plan DMM-179.

## Top Equipos más listos para migrar primero

| Equipo | Código | Familia | Zonas tocadas | Repuestos | Manual | Alistamiento |
|---|---|---|---|---|---|---|
${eqConActividad.sort((a, b) => b.fracttalPct - a.fracttalPct || b.repuestos.length - a.repuestos.length).slice(0, 35).map((x) => `| [[${x.eqNoteName}|${x.eq.n}]] | \`${x.eq.c}\` | ${x.familia} | ${x.atacadas + x.conPend}/${x.zonasEstado.length} | ${x.repuestos.length} | ${x.manuales.length ? "✅" : "⬜"} | **${x.fracttalPct}%** |`).join("\n")}
`, "utf8");

// 10b. Escribir Consumo-y-Alertas.md (00-Inicio/)
const agotadosMap = new Map();
EQUIPOS.forEach((eq) => (eq.r || []).forEach((r) => {
  const cod = String(r.cod || "").trim();
  if (!cod || Number(r.e) !== 0) return;
  const cur = agotadosMap.get(cod) || { cod, desc: r.d || cod, equipos: new Set() };
  const eqMatch = eqConActividad.find((x) => x.eq.c === eq.c);
  cur.equipos.add(eqMatch ? `[[${eqMatch.eqNoteName}]]` : eq.n);
  agotadosMap.set(cod, cur);
}));

const consMap = new Map();
(COMPRAS_DATA.lineas || []).forEach((l) => {
  if (!l || l.el === "ANULADA" || l.eo === "ANULADA" || !l.c) return;
  const cod = String(l.c).trim();
  const cur = consMap.get(cod) || { cod, desc: l.d || cod, veces: 0, totalQ: 0, u: l.u || "UN" };
  cur.veces++;
  cur.totalQ += Number(l.o || l.q || 0);
  consMap.set(cod, cur);
});
const topConsumo = [...consMap.values()].filter((x) => x.veces >= 2).sort((a, b) => b.veces - a.veces || b.totalQ - a.totalQ).slice(0, 40);
const topAgotados = [...agotadosMap.values()].sort((a, b) => b.equipos.size - a.equipos.size).slice(0, 40);

writeFileSync(join(VAULT, "00-Inicio", "Consumo-y-Alertas.md"), `---
tipo: moc
tags: [inicio, consumo, alertas, repuestos]
---

# 📦 Consumo Regular y Alertas de Stock

> Generado unificando el plan DMM-179 y el histórico de compras/requisiciones (${COMPRAS_DATA.desde || "—"} a ${COMPRAS_DATA.hasta || "—"}).
> [[MOC-Planta|← Volver al Mapa de Planta]]

## 🚨 Repuestos en stock 0 dentro del Plan (${agotadosMap.size} códigos)

| Código | Descripción | Equipos afectados |
|---|---|---|
${topAgotados.map((x) => `| ${repuestosConNota.has(x.cod) ? `[[REP-${safeFile(x.cod)}|${x.cod}]]` : `\`${x.cod}\``} | ${x.desc.replace(/\|/g, "/")} | ${[...x.equipos].slice(0, 3).join(", ")} |`).join("\n")}

## 🔁 Repuestos de Consumo Regular (mayor rotación)

| Código | Descripción | Pedidos en el año | Cantidad total |
|---|---|---|---|
${topConsumo.map((x) => `| ${repuestosConNota.has(x.cod) ? `[[REP-${safeFile(x.cod)}|${x.cod}]]` : `\`${x.cod}\``} | ${x.desc.replace(/\|/g, "/")} | ${x.veces} | ${x.totalQ} ${x.u} |`).join("\n")}
`, "utf8");

// 10c. Escribir Cola-Legalizacion-Fracttal.md y Guia-Agentes.md (00-Inicio/)
const pendLeg = colaFracttalNotes.filter((x) => x.fEstado !== "legalizado");
const yaLeg = colaFracttalNotes.filter((x) => x.fEstado === "legalizado");

writeFileSync(join(VAULT, "00-Inicio", "Cola-Legalizacion-Fracttal.md"), `---
tipo: moc
tags: [inicio, fracttal, pendiente-fracttal]
---

# 📋 Cola de Legalización en Fracttal (Auditoría)

> Toda intervención técnica documentada debe quedar legalizada con su número de OT en Fracttal.
> Exportación tabular lista en \`../export-fracttal/ots-para-legalizar-fracttal.csv\`.
> [[MOC-Planta|← Volver al Mapa de Planta]]

## ⏳ Pendientes por legalizar (${pendLeg.length})

${pendLeg.length ? pendLeg.map((x) => `- [ ] **${x.i.fecha}** · [[${x.eqName}]] · [[${x.noteName}|Ver detalle]] (${x.i.tipo || "parada"} · ${x.i.quien || "Taller"})
  - **Zonas:** ${x.zHits.length ? x.zHits.map((z) => `[[${safeFile(z)}]]`).join(", ") : "General"}
  - **Trabajo:** ${(x.i.hallazgos || x.i.revisado || "").slice(0, 180)}
  - **Cerrar con:** \`npm run mtto -- legalizar --id ${x.i.id} --ot <OT-FRACTTAL>\``).join("\n\n") : "_Todo legalizado al día._"}

## ✅ Ya legalizadas en Fracttal (${yaLeg.length})

${yaLeg.length ? yaLeg.map((x) => `- [x] **${x.i.fecha}** · [[${x.eqName}]] · OT \`${x.fOt}\` · [[${x.noteName}|Ver detalle]]`).join("\n") : "_Aún no se han marcado OTs como legalizadas._"}
`, "utf8");

writeFileSync(join(VAULT, "00-Inicio", "Guia-Agentes.md"), `---
tipo: moc
tags: [inicio, agentes]
---

# 🤖 Guía Rápida para Agentes Autónomos

Este repositorio conecta en un solo entorno:
1. **App Web** (\`index.html\` + \`assets/js/\` + Firebase)
2. **Memoria Obsidian** (\`obsidian-mtto/\`)
3. **CLI Determinista** (\`scripts/agente-mtto.mjs\`)
4. **Tablas Fracttal** (\`export-fracttal/\`)
5. **Servidor MCP en vivo** (\`mcp/\`)

## Comandos principales
- \`npm run mtto -- buscar <texto>\` — encuentra equipo y ruta de su nota Obsidian.
- \`npm run mtto -- ficha <cod_o_nombre>\` — expediente completo (zonas, reparaciones, pendientes, repuestos, manuales).
- \`npm run mtto -- registrar ...\` — registra nueva reparación/intervención y actualiza la app + Obsidian + Fracttal.
- \`npm run mtto -- cola-fracttal\` — lista qué falta por legalizar en Fracttal.
- \`npm run mtto -- legalizar --id <id> --ot <OT>\` — cierra la OT en la bitácora.
- \`npm run sync\` — valida sintaxis y regenera todo el entorno antes de subir a GitHub.

Ver instrucciones completas en \`AGENTS.md\` y skills en \`.agents/skills/\`.
`, "utf8");

// 11. Configuración visual del Graph View en Obsidian (.obsidian/graph.json)
writeFileSync(join(VAULT, ".obsidian", "graph.json"), JSON.stringify({
  "collapse-filter": false,
  search: "",
  showTags: false,
  showAttachments: false,
  hideUnresolved: false,
  showOrphans: true,
  "collapse-color-groups": false,
  colorGroups: [
    { query: "tag:#pendiente", color: { a: 1, rgb: 14431557 } },
    { query: "path:01-Equipos", color: { a: 1, rgb: 2447080 } },
    { query: "path:02-Zonas", color: { a: 1, rgb: 367209 } },
    { query: "path:03-Repuestos", color: { a: 1, rgb: 14251782 } },
    { query: "path:04-Mantenimientos", color: { a: 1, rgb: 8141549 } },
    { query: "path:05-Manuales", color: { a: 1, rgb: 561586 } }
  ],
  "collapse-display": false,
  showArrow: true,
  textFadeMultiplier: 0,
  nodeSizeMultiplier: 1.15,
  lineSizeMultiplier: 0.9,
  "collapse-forces": false,
  centerStrength: 0.5,
  repelStrength: 10,
  linkStrength: 0.8,
  linkDistance: 220
}, null, 2), "utf8");

// 12. Escribir los 4 CSVs listos para Fracttal
writeCSV(join(FRACTTAL_DIR, "activos-y-subequipos.csv"),
  ["Codigo_Activo", "Nombre_Equipo", "Sede", "Centro_Costo", "Tipo", "Familia", "Sub_Equipo_Zona", "Estado_Zona", "Ultima_Intervencion", "Pendientes_Zona"],
  csvActivos);
writeCSV(join(FRACTTAL_DIR, "repuestos-bom.csv"),
  ["Codigo_Activo", "Nombre_Equipo", "Estacion_Sistema", "Codigo_Repuesto", "Descripcion_Repuesto", "Cantidad", "Frecuencia", "Ultimo_Cambio", "Existencia_Almacen", "Ubicacion_Almacen"],
  csvRepuestos);
writeCSV(join(FRACTTAL_DIR, "pendientes-y-hallazgos.csv"),
  ["Codigo_Activo", "Nombre_Equipo", "Sub_Equipo_Zona", "Fecha", "Urgencia", "Pendiente_Por_Revisar"],
  csvPendientes);
writeCSV(join(FRACTTAL_DIR, "resumen-alistamiento-fracttal.csv"),
  ["Codigo_Activo", "Nombre_Equipo", "Sede", "Centro_Costo", "Familia", "Zonas_Atacadas", "Zonas_Pendientes", "Zonas_Sin_Registro", "Total_Repuestos", "Manuales_Vinculados", "Alistamiento_Fracttal_Pct"],
  csvResumen);
writeCSV(join(FRACTTAL_DIR, "ots-para-legalizar-fracttal.csv"),
  ["ID_Registro", "Fecha", "Codigo_Activo", "Nombre_Equipo", "Sub_Equipo_Zonas", "Tipo_OT", "Tecnico", "Trabajo_Realizado", "Pendientes_Abiertos", "Estado_Trabajo", "Estado_Legalizacion_Fracttal", "OT_Fracttal"],
  colaFracttalRows);

console.log(`✅ Red de conocimiento Obsidian generada en: ${VAULT}`);
console.log(`   - ${eqConActividad.length} equipos · ${zonasGlobales.size} zonas · ${repuestosConNota.size} repuestos compartidos · ${INSPECCIONES.length} mantenimientos · ${MANUALES_PDF.length} manuales`);
console.log(`✅ Exportación CSV para Fracttal generada en: ${FRACTTAL_DIR}`);
console.log(`   - activos-y-subequipos.csv (${csvActivos.length} filas)`);
console.log(`   - repuestos-bom.csv (${csvRepuestos.length} filas)`);
console.log(`   - pendientes-y-hallazgos.csv (${csvPendientes.length} filas)`);
console.log(`   - resumen-alistamiento-fracttal.csv (${csvResumen.length} filas)`);
console.log(`   - ots-para-legalizar-fracttal.csv (${colaFracttalRows.length} filas)`);

// 13. Si existe la bóveda privada hermana ../Mantenimiento (mantenimiento-farmacapsulas),
//     espejar allí las carpetas de la red (00-Inicio..05-Manuales) sin tocar su .obsidian/ ni cerebro/.
const BOVEDA_PRIVADA = join(RAIZ, "..", "Mantenimiento");
if (existsSync(join(BOVEDA_PRIVADA, ".git"))) {
  const destino = join(BOVEDA_PRIVADA, "red-planta");
  mkdirSync(destino, { recursive: true });
  for (const sub of ["00-Inicio", "01-Equipos", "02-Zonas", "03-Repuestos", "04-Mantenimientos", "05-Manuales"]) {
    const destSub = join(destino, sub);
    if (existsSync(destSub)) rmSync(destSub, { recursive: true, force: true });
    cpSync(join(VAULT, sub), destSub, { recursive: true });
  }
  console.log(`✅ Espejada red de planta en bóveda privada: ${destino}`);
}
