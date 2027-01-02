#!/usr/bin/env node
// ============================================================================
//  SINCRONIZACIÓN INTEGRAL DEL ENTORNO (sync-entorno.mjs)
// ============================================================================
//  1. Valida sintaxis JS en assets/js/*.js y scripts/*.mjs clave.
//  2. Regenera la red de conocimiento Obsidian y los CSVs de Fracttal.
//  3. Actualiza las marcas de caché (?v=...) en index.html y reporte.html.
//  4. Muestra resumen de estado y cola pendiente en Fracttal.
//
//  Uso:
//    node scripts/sync-entorno.mjs
//    node scripts/sync-entorno.mjs --solo-check
// ============================================================================

import { readdirSync, readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";
import vm from "node:vm";

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), "..");
const soloCheck = process.argv.includes("--solo-check");

const jsFiles = readdirSync(join(RAIZ, "assets/js"))
  .filter((f) => f.endsWith(".js") && f !== "reportes-data.js")
  .map((f) => join("assets/js", f));

const mjsFiles = [
  "scripts/agente-mtto.mjs",
  "scripts/generar-obsidian.mjs",
  "scripts/generar-partes.mjs",
  "scripts/lib/partes.mjs",
  "scripts/bump-assets.mjs",
  "scripts/sync-entorno.mjs"
];

let verificados = 0;
for (const rel of [...jsFiles, ...mjsFiles]) {
  execFileSync("node", ["--check", join(RAIZ, rel)], { stdio: "pipe" });
  verificados++;
}
console.log(`✅ Sintaxis verificada (${verificados} archivos JS/MJS sin errores).`);

if (!soloCheck) {
  execFileSync("node", [join(RAIZ, "scripts/generar-partes.mjs")], { stdio: "inherit" });
  execFileSync("node", [join(RAIZ, "scripts/generar-obsidian.mjs")], { stdio: "inherit" });
  execFileSync("node", [join(RAIZ, "scripts/bump-assets.mjs")], { stdio: "inherit" });
}

// Contar cola pendiente de legalización Fracttal
const ctx = { window: {} };
vm.createContext(ctx);
vm.runInContext(readFileSync(join(RAIZ, "assets/js/inspecciones-registro.js"), "utf8"), ctx);
const insps = ctx.window.INSPECCIONES_REGISTRO || [];
const pendFracttal = insps.filter((i) => (i?.fracttal?.estado || "pendiente") !== "legalizado").length;
console.log(`📋 Intervenciones en bitácora: ${insps.length} · Pendientes de legalizar en Fracttal: ${pendFracttal}`);
