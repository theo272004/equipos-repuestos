#!/usr/bin/env node
// ============================================================================
//  CRUCE AUTOMÁTICO EQUIPOS_PLAN (346) vs EXPORT DE FRACTTAL ONE (406)
// ============================================================================
//  Resuelve el cruce 110 vs 164 por código, código antiguo y similitud de nombre
//  separando automáticamente:
//    1. Empates exactos por código
//    2. Probables empates por nombre/sede (les falta "Antiguo Código" en Fracttal)
//    3. Sub-equipos / auxiliares propios de Fracttal (blowers, bombas {PM}, etc.)
//    4. Equipos del plan DMM-179 pendientes por crear o revisar en Fracttal
//
//  Uso:
//    npm run cruce-fracttal -- "ruta/al/export-equipos-fracttal.csv"
// ============================================================================

import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), "..");
const SALIDA = join(RAIZ, "export-fracttal", "cruce-fracttal-resultado.csv");

const plano = (t) => String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const tokens = (t) => new Set(plano(t).split(" ").filter((w) => w.length >= 2));
const jaccard = (a, b) => {
  if (!a.size || !b.size) return 0;
  let inter = 0;
  for (const x of a) if (b.has(x)) inter++;
  return inter / (a.size + b.size - inter);
};

function parseCSV(text) {
  const sep = text.split(/\r?\n/)[0].includes(";") ? ";" : ",";
  const rows = [];
  let row = [], cur = "", inQ = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQ) {
      if (ch === '"' && text[i + 1] === '"') { cur += '"'; i++; }
      else if (ch === '"') inQ = false;
      else cur += ch;
    } else {
      if (ch === '"') inQ = true;
      else if (ch === sep) { row.push(cur.trim()); cur = ""; }
      else if (ch === "\n") { row.push(cur.trim()); rows.push(row); row = []; cur = ""; }
      else if (ch !== "\r") cur += ch;
    }
  }
  if (cur || row.length) { row.push(cur.trim()); rows.push(row); }
  const headers = (rows.shift() || []).map((h) => plano(h));
  return rows.filter((r) => r.some(Boolean)).map((r) => {
    const obj = {};
    headers.forEach((h, i) => { obj[h] = r[i] || ""; });
    return obj;
  });
}

const archivo = process.argv.slice(2).find((a) => !a.startsWith("--"));
if (!archivo || !existsSync(archivo)) {
  console.log("Uso: npm run cruce-fracttal -- \"ruta/al/export-equipos-fracttal.csv\"");
  console.log("Exporta el listado de equipos desde Fracttal One (Inventarios → Equipos → Exportar CSV) y pásalo aquí.");
  process.exit(1);
}

const ctx = { window: {} };
vm.createContext(ctx);
vm.runInContext(readFileSync(join(RAIZ, "assets/equipos.js"), "utf8"), ctx);
const plan = ctx.window.EQUIPOS_PLAN?.equipos || [];

const fracttal = parseCSV(readFileSync(archivo, "utf8").replace(/^\uFEFF/, ""));
const getCol = (r, cands) => {
  for (const c of cands) {
    const k = Object.keys(r).find((x) => x.includes(c));
    if (k && r[k]) return r[k];
  }
  return "";
};

const fItems = fracttal.map((r) => {
  const cod = getCol(r, ["codigo", "code"]);
  const nombre = getCol(r, ["descripcion", "nombre", "name", "activo"]);
  const notas = getCol(r, ["notas", "notes", "antiguo", "numero de activo", "serial"]);
  const ubic = getCol(r, ["ubicacion", "location", "sede"]);
  const allCod = `${cod} ${notas}`;
  return { cod, nombre, notas, ubic, allCod, toks: tokens(nombre) };
});

const empatadosF = new Set();
const out = [];
let exactos = 0, porNombre = 0, sinMatch = 0;

for (const eq of plan) {
  const exactIdx = fItems.findIndex((f) => eq.c && f.allCod.includes(eq.c));
  if (exactIdx >= 0) {
    empatadosF.add(exactIdx);
    exactos++;
    out.push(["EMPATE_CODIGO", eq.c, eq.n, eq.u || "", fItems[exactIdx].cod, fItems[exactIdx].nombre, "100%", "OK"]);
    continue;
  }
  const eqToks = tokens(eq.n);
  let bestIdx = -1, bestScore = 0;
  fItems.forEach((f, idx) => {
    if (empatadosF.has(idx)) return;
    const sc = jaccard(eqToks, f.toks);
    if (sc > bestScore) { bestScore = sc; bestIdx = idx; }
  });
  if (bestIdx >= 0 && bestScore >= 0.45) {
    empatadosF.add(bestIdx);
    porNombre++;
    out.push(["PROBABLE_FALTA_CODIGO_ANTIGUO", eq.c, eq.n, eq.u || "", fItems[bestIdx].cod, fItems[bestIdx].nombre, `${Math.round(bestScore * 100)}%`, `Agregar código ${eq.c} en Notas de Fracttal`]);
  } else {
    sinMatch++;
    out.push(["FALTANTE_EN_FRACTTAL", eq.c, eq.n, eq.u || "", "", "", "0%", "Verificar si falta crear o dar de baja"]);
  }
}

fItems.forEach((f, idx) => {
  if (empatadosF.has(idx)) return;
  const esSub = /\{pm\}|blower|vent-|bomba.*agua fria/i.test(`${f.cod} ${f.nombre}`);
  out.push([esSub ? "SUBEQUIPO_FRACTTAL" : "SOLO_EN_FRACTTAL", "", "", f.ubic, f.cod, f.nombre, "", esSub ? "Sub-equipo/componente propio de Fracttal" : "Revisar contra DMM-179"]);
});

const csvCell = (v) => {
  const s = String(v ?? "").replace(/\r?\n/g, " ").trim();
  return /[",;\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
mkdirSync(dirname(SALIDA), { recursive: true });
writeFileSync(SALIDA, "\uFEFF" + [
  ["Categoria", "Codigo_Plan", "Nombre_Plan", "Sede", "Codigo_Fracttal", "Nombre_Fracttal", "Similitud", "Accion_Sugerida"].map(csvCell).join(","),
  ...out.map((r) => r.map(csvCell).join(","))
].join("\n"), "utf8");

console.log(`✅ Cruce completado -> ${SALIDA}`);
console.log(`   - Empates exactos por código: ${exactos}`);
console.log(`   - Probables empates por nombre (falta Antiguo Código): ${porNombre}`);
console.log(`   - Faltantes en Fracttal: ${sinMatch}`);
console.log(`   - Solo en Fracttal / Sub-equipos: ${fItems.length - empatadosF.size}`);
